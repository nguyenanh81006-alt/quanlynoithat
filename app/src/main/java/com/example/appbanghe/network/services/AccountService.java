package com.example.appbanghe.network.services;

import com.example.appbanghe.network.dto.LoginRequest;
import com.example.appbanghe.network.dto.RegisterRequest;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;

public interface AccountService {

    @POST("tai-khoan/dang-ky")
    Call<JsonObject> dangKy(@Body RegisterRequest body);

    @POST("tai-khoan/dang-nhap")
    Call<JsonObject> dangNhap(@Body LoginRequest body);

    @POST("tai-khoan/dang-xuat")
    Call<JsonObject> dangXuat();

    @GET("tai-khoan/toi")
    Call<JsonObject> toi();
}
