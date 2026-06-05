package com.rebt.mobile

import android.content.Context
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest
import java.security.SecureRandom

class AuthBridge(private val context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    data class UserRecord(
        val username: String,
        val saltHex: String,
        val hashHex: String,
        val createdAt: Long
    )

    fun isLoggedInNative(): Boolean {
        return !prefs.getString(KEY_SESSION_USER, null).isNullOrBlank()
    }

    private fun getSessionUserNative(): String? {
        return prefs.getString(KEY_SESSION_USER, null)?.trim()?.ifBlank { null }
    }

    private fun setSessionUserNative(username: String?) {
        prefs.edit().apply {
            if (username.isNullOrBlank()) remove(KEY_SESSION_USER) else putString(KEY_SESSION_USER, username)
        }.apply()
    }

    private fun readUsers(): MutableList<UserRecord> {
        val raw = prefs.getString(KEY_USERS_JSON, "[]") ?: "[]"
        val arr = JSONArray(raw)
        val out = mutableListOf<UserRecord>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            val username = o.optString("username", "").trim()
            val saltHex = o.optString("salt", "").trim()
            val hashHex = o.optString("hash", "").trim()
            val createdAt = o.optLong("createdAt", System.currentTimeMillis())
            if (username.isNotEmpty() && saltHex.isNotEmpty() && hashHex.isNotEmpty()) {
                out.add(UserRecord(username, saltHex, hashHex, createdAt))
            }
        }
        return out
    }

    private fun writeUsers(users: List<UserRecord>) {
        val arr = JSONArray()
        users.forEach { u ->
            val o = JSONObject()
            o.put("username", u.username)
            o.put("salt", u.saltHex)
            o.put("hash", u.hashHex)
            o.put("createdAt", u.createdAt)
            arr.put(o)
        }
        prefs.edit().putString(KEY_USERS_JSON, arr.toString()).apply()
    }

    private fun sha256(input: ByteArray): ByteArray {
        return MessageDigest.getInstance("SHA-256").digest(input)
    }

    private fun bytesToHex(bytes: ByteArray): String {
        val sb = StringBuilder(bytes.size * 2)
        for (b in bytes) {
            sb.append(String.format("%02x", b))
        }
        return sb.toString()
    }

    private fun hexToBytes(hex: String): ByteArray {
        if (hex.length % 2 != 0) return ByteArray(0)
        val out = ByteArray(hex.length / 2)
        var i = 0
        while (i < hex.length) {
            val value = hex.substring(i, i + 2).toIntOrNull(16) ?: return ByteArray(0)
            out[i / 2] = value.toByte()
            i += 2
        }
        return out
    }

    private fun constantTimeEqualsHex(aHex: String, bHex: String): Boolean {
        val a = hexToBytes(aHex)
        val b = hexToBytes(bHex)
        if (a.isEmpty() || b.isEmpty()) return false
        return MessageDigest.isEqual(a, b)
    }

    private fun computePasswordHash(password: String, salt: ByteArray): String {
        val pwd = password.toByteArray(Charsets.UTF_8)
        val combined = ByteArray(salt.size + pwd.size)
        System.arraycopy(salt, 0, combined, 0, salt.size)
        System.arraycopy(pwd, 0, combined, salt.size, pwd.size)
        return bytesToHex(sha256(combined))
    }

    private fun normalizeUsername(username: String): String {
        return username.trim()
    }

    private fun findUser(users: List<UserRecord>, username: String): UserRecord? {
        return users.firstOrNull { it.username.equals(username, ignoreCase = true) }
    }

    private fun okResponse(message: String, extra: JSONObject.() -> Unit = {}): String {
        val o = JSONObject()
        o.put("ok", true)
        o.put("message", message)
        o.extra()
        return o.toString()
    }

    private fun errResponse(message: String): String {
        val o = JSONObject()
        o.put("ok", false)
        o.put("message", message)
        return o.toString()
    }

    @JavascriptInterface
    fun getCurrentUser(): String {
        val user = getSessionUserNative()
        return if (user.isNullOrBlank()) "" else user
    }

    @JavascriptInterface
    fun isLoggedIn(): Boolean {
        return isLoggedInNative()
    }

    @JavascriptInterface
    fun logout(): String {
        setSessionUserNative(null)
        return okResponse("Sesion cerrada.")
    }

    @JavascriptInterface
    fun register(usernameRaw: String?, passwordRaw: String?, confirmRaw: String?): String {
        val username = normalizeUsername(usernameRaw ?: "")
        val password = passwordRaw ?: ""
        val confirm = confirmRaw ?: ""

        if (username.length < 3) return errResponse("El usuario debe tener al menos 3 caracteres.")
        if (password.length < 6) return errResponse("La contrasena debe tener al menos 6 caracteres.")
        if (password != confirm) return errResponse("Las contrasenas no coinciden.")

        val users = readUsers()
        if (findUser(users, username) != null) {
            return errResponse("Ese usuario ya existe.")
        }

        val salt = ByteArray(16)
        SecureRandom().nextBytes(salt)
        val saltHex = bytesToHex(salt)
        val hashHex = computePasswordHash(password, salt)

        val record = UserRecord(
            username = username,
            saltHex = saltHex,
            hashHex = hashHex,
            createdAt = System.currentTimeMillis()
        )
        users.add(record)
        writeUsers(users)
        setSessionUserNative(username)

        return okResponse("Cuenta creada.", extra = {
            put("username", username)
        })
    }

    @JavascriptInterface
    fun login(usernameRaw: String?, passwordRaw: String?): String {
        val username = normalizeUsername(usernameRaw ?: "")
        val password = passwordRaw ?: ""

        if (username.isBlank() || password.isBlank()) {
            return errResponse("Usuario y contrasena son obligatorios.")
        }

        val users = readUsers()
        val user = findUser(users, username) ?: return errResponse("Credenciales invalidas.")
        val salt = hexToBytes(user.saltHex)
        if (salt.isEmpty()) return errResponse("Credenciales invalidas.")

        val incomingHash = computePasswordHash(password, salt)
        if (!constantTimeEqualsHex(incomingHash, user.hashHex)) {
            return errResponse("Credenciales invalidas.")
        }

        setSessionUserNative(user.username)
        return okResponse("Sesion iniciada.", extra = {
            put("username", user.username)
        })
    }

    companion object {
        private const val PREFS_NAME = "rebt_auth"
        private const val KEY_USERS_JSON = "users_json"
        private const val KEY_SESSION_USER = "session_user"
    }
}
