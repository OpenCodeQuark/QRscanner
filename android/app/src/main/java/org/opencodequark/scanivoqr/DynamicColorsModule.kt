package org.opencodequark.scanivoqr

import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import java.util.Locale

/** Reads Android's wallpaper-derived system tonal palettes (API 31+). */
class DynamicColorsModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
    override fun getName() = "DynamicColors"

    private fun palette(vararg entries: Pair<String, Int>): WritableMap =
        Arguments.createMap().apply {
            entries.forEach { (key, id) ->
                val color = context.resources.getColor(id, null)
                putString(key, String.format(Locale.US, "#%06X", color and 0xFFFFFF))
            }
        }

    @ReactMethod
    fun getPalettes(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            promise.resolve(null)
            return
        }
        try {
            val result = Arguments.createMap()
            result.putMap("light", palette(
                "primary" to android.R.color.system_accent1_600,
                "onPrimary" to android.R.color.system_accent1_0,
                "primaryLight" to android.R.color.system_accent1_200,
                "primaryDark" to android.R.color.system_accent1_800,
                "backgroundDark" to android.R.color.system_neutral1_50,
                "backgroundLight" to android.R.color.system_neutral1_0,
                "cardDark" to android.R.color.system_neutral1_0,
                "cardLight" to android.R.color.system_neutral2_100,
                "textPrimary" to android.R.color.system_neutral1_900,
                "textSecondary" to android.R.color.system_neutral2_700,
                "textTertiary" to android.R.color.system_neutral2_600,
                "divider" to android.R.color.system_neutral2_200,
                "iconBg" to android.R.color.system_accent2_100,
                "switchOff" to android.R.color.system_neutral2_300,
                "indigo" to android.R.color.system_accent1_600
            ))
            result.putMap("dark", palette(
                "primary" to android.R.color.system_accent1_200,
                "onPrimary" to android.R.color.system_accent1_800,
                "primaryLight" to android.R.color.system_accent1_100,
                "primaryDark" to android.R.color.system_accent1_600,
                "backgroundDark" to android.R.color.system_neutral1_900,
                "backgroundLight" to android.R.color.system_neutral1_800,
                "cardDark" to android.R.color.system_neutral1_800,
                "cardLight" to android.R.color.system_neutral2_700,
                "textPrimary" to android.R.color.system_neutral1_100,
                "textSecondary" to android.R.color.system_neutral2_200,
                "textTertiary" to android.R.color.system_neutral2_300,
                "divider" to android.R.color.system_neutral2_700,
                "iconBg" to android.R.color.system_accent2_700,
                "switchOff" to android.R.color.system_neutral2_600,
                "indigo" to android.R.color.system_accent1_200
            ))
            promise.resolve(result)
        } catch (_: Exception) {
            // Devices without a usable system palette retain the normal app theme.
            promise.resolve(null)
        }
    }
}
