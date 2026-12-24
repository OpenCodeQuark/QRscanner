package org.opencodequark.scanivoqr

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.mlkit.vision.barcode.BarcodeScanner
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicReference

/** Decodes the user-selected image on-device without storage permissions. */
class GalleryScannerModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
    private val pending = AtomicReference<Promise?>(null)
    private val worker = Executors.newSingleThreadExecutor()

    private val listener = object : BaseActivityEventListener() {
        override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
            if (requestCode != REQUEST_IMAGE) return
            val promise = pending.get() ?: return
            if (resultCode == Activity.RESULT_CANCELED) {
                resolve(promise, null)
                return
            }
            val uri = data?.data
            if (resultCode != Activity.RESULT_OK || uri == null) {
                reject(promise, "IMAGE_UNAVAILABLE", "Could not access the selected image.")
                return
            }
            try {
                worker.execute { decode(uri, promise) }
            } catch (_: Exception) {
                reject(promise, "SCAN_FAILED", "Could not start image scanning.")
            }
        }
    }

    init { context.addActivityEventListener(listener) }

    override fun getName() = "GalleryScanner"

    @ReactMethod
    fun scanImage(promise: Promise) {
        val activity = currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Image picker is not available.")
            return
        }
        if (!pending.compareAndSet(null, promise)) {
            promise.reject("BUSY", "An image scan is already in progress.")
            return
        }
        activity.runOnUiThread {
            try {
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "image/*"
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                activity.startActivityForResult(intent, REQUEST_IMAGE)
            } catch (_: Exception) {
                reject(promise, "PICKER_FAILED", "Could not open the image picker.")
            }
        }
    }

    private fun readBitmap(uri: Uri): Bitmap {
        val resolver = context.contentResolver
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        require(bounds.outWidth > 0 && bounds.outHeight > 0)
        var sample = 1
        while (maxOf(bounds.outWidth, bounds.outHeight) / sample > MAX_EDGE) sample *= 2
        val options = BitmapFactory.Options().apply {
            inSampleSize = sample
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        return resolver.openInputStream(uri)?.use {
            BitmapFactory.decodeStream(it, null, options)
        } ?: throw IllegalArgumentException("Unreadable image")
    }

    private fun decode(uri: Uri, promise: Promise) {
        var bitmap: Bitmap? = null
        var scanner: BarcodeScanner? = null
        try {
            val imageBitmap = readBitmap(uri)
            bitmap = imageBitmap
            val client = BarcodeScanning.getClient(
                BarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build()
            )
            scanner = client
            client.process(InputImage.fromBitmap(imageBitmap, 0)).addOnCompleteListener { task ->
                try {
                    if (task.isSuccessful) {
                        val codes = Arguments.createArray()
                        task.result.orEmpty().mapNotNull { it.rawValue }
                            .filter { it.isNotBlank() }.distinct().forEach { codes.pushString(it) }
                        resolve(promise, codes)
                    } else {
                        reject(promise, "SCAN_FAILED", "Could not scan the selected image.")
                    }
                } finally {
                    client.close()
                    imageBitmap.recycle()
                }
            }
        } catch (_: Exception) {
            scanner?.close()
            bitmap?.recycle()
            reject(promise, "IMAGE_UNREADABLE", "Could not read the selected image.")
        } catch (_: OutOfMemoryError) {
            scanner?.close()
            bitmap?.recycle()
            reject(promise, "IMAGE_TOO_LARGE", "The selected image is too large.")
        }
    }

    private fun resolve(promise: Promise, value: Any?) {
        if (pending.compareAndSet(promise, null)) promise.resolve(value)
    }

    private fun reject(promise: Promise, code: String, message: String) {
        if (pending.compareAndSet(promise, null)) promise.reject(code, message)
    }

    override fun invalidate() {
        context.removeActivityEventListener(listener)
        pending.getAndSet(null)?.reject("SCAN_CANCELLED", "Image scan was interrupted.")
        worker.shutdownNow()
        super.invalidate()
    }

    companion object {
        private const val REQUEST_IMAGE = 4921
        private const val MAX_EDGE = 3072
    }
}
