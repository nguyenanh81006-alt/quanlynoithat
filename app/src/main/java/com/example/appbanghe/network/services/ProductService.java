package com.example.appbanghe.network.services;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.http.GET;
import retrofit2.http.Path;
import retrofit2.http.Query;

public interface ProductService {

    @GET("san-pham")
    Call<JsonObject> getSanPham(
            @Query("danhMucId") Integer danhMucId,
            @Query("tuKhoa") String tuKhoa,
            @Query("trang") Integer trang,
            @Query("gioiHan") Integer gioiHan
    );

    @GET("san-pham/{id}")
    Call<JsonObject> getSanPhamChiTiet(@Path("id") long id);

    @GET("san-pham/{id}/hinh-anh")
    Call<JsonArray> getSanPhamHinhAnh(@Path("id") long id);
}
