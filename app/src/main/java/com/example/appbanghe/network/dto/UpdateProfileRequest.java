package com.example.appbanghe.network.dto;

public class UpdateProfileRequest {
    public String hoTen;
    public String soDienThoai;
    public String diaChi;

    public UpdateProfileRequest(String hoTen, String soDienThoai, String diaChi) {
        this.hoTen = hoTen;
        this.soDienThoai = soDienThoai;
        this.diaChi = diaChi;
    }
}
