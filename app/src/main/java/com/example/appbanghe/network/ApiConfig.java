package com.example.appbanghe.network;

public final class ApiConfig {
    private ApiConfig() {
    }

    public static final String BASE_URL = "http://10.0.2.2:4000/";

    public static String resolveUrl(String value) {
        if (value == null) {
            return "";
        }

        String v = value.trim();
        if (v.isEmpty()) {
            return "";
        }

        if ("null".equalsIgnoreCase(v) || "undefined".equalsIgnoreCase(v)) {
            return "";
        }

        int comma = v.indexOf(',');
        if (comma >= 0) {
            v = v.substring(0, comma).trim();
            if (v.isEmpty()) {
                return "";
            }
        }

        if (v.startsWith("http://") || v.startsWith("https://")) {
            return v;
        }

        if (v.startsWith("/")) {
            v = v.substring(1);
        }

        return BASE_URL + v;
    }
}