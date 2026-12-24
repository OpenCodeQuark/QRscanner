package org.opencodequark.scanivoqr

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/** Opens the system app chooser; this module never authorizes a payment. */
class UpiLauncherModule(context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
    override fun getName() = "UpiLauncher"

    @ReactMethod
    fun openChooser(paymentUri: String, promise: Promise) {
        val activity = currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "UPI app chooser is unavailable.")
            return
        }

        val uri = Uri.parse(paymentUri)
        if (uri.scheme != "upi" || uri.authority != "pay" ||
            uri.queryParameterNames.none { it.equals("pa", ignoreCase = true) &&
                !uri.getQueryParameter(it).isNullOrBlank() }) {
            promise.reject("INVALID_UPI", "Invalid UPI payment URI.")
            return
        }

        activity.runOnUiThread {
            try {
                val intent = Intent(Intent.ACTION_VIEW, uri)
                if (intent.resolveActivity(activity.packageManager) == null) {
                    promise.reject("NO_UPI_APP", "No compatible UPI app is installed.")
                    return@runOnUiThread
                }
                activity.startActivity(Intent.createChooser(intent, "Choose UPI app"))
                promise.resolve(null)
            } catch (_: ActivityNotFoundException) {
                promise.reject("NO_UPI_APP", "No compatible UPI app is installed.")
            } catch (_: Exception) {
                promise.reject("UPI_CHOOSER_FAILED", "Unable to open the UPI app chooser.")
            }
        }
    }
}
