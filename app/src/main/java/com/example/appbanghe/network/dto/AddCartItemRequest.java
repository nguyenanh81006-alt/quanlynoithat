package com.example.appbanghe.network.dto;

public class AddCartItemRequest {
    public long sanPhamId;
    public int soLuong;

    public AddCartItemRequest(long sanPhamId, int soLuong) {
        this.sanPhamId = sanPhamId;
        this.soLuong = soLuong;
    }
}
