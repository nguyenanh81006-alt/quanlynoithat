package com.example.appbanghe.network.dto;

public class ReviewRequest {
    public int soSao;
    public String noiDung;

    public ReviewRequest(int soSao, String noiDung) {
        this.soSao = soSao;
        this.noiDung = noiDung;
    }
}
