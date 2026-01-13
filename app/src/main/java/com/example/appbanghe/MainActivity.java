package com.example.appbanghe;

import android.os.Bundle;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.example.appbanghe.network.ApiClient;
import com.example.appbanghe.network.services.CatalogService;
import com.google.gson.JsonArray;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        TextView tv = findViewById(R.id.tv_api_result);
        CatalogService service = ApiClient.createService(this, CatalogService.class);
        service.getDanhMuc().enqueue(new Callback<JsonArray>() {
            @Override
            public void onResponse(Call<JsonArray> call, Response<JsonArray> response) {
                if (!response.isSuccessful()) {
                    tv.setText("API lỗi: HTTP " + response.code());
                    return;
                }

                JsonArray body = response.body();
                int count = body == null ? 0 : body.size();
                tv.setText("Danh mục: " + count + "\n" + (body == null ? "" : body.toString()));
            }

            @Override
            public void onFailure(Call<JsonArray> call, Throwable t) {
                tv.setText("API lỗi: " + t.getMessage());
            }
        });
    }
}