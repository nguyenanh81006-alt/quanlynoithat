package com.example.appbanghe;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.example.appbanghe.network.ApiClient;
import com.example.appbanghe.network.services.AccountService;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AccountActivity extends AppCompatActivity {

    private EditText etName;
    private EditText etEmail;
    private EditText etPhone;
    private EditText etAddress;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_account);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.account_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        View btnBack = findViewById(R.id.btn_back);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        etName = findViewById(R.id.et_account_name);
        etEmail = findViewById(R.id.et_account_email);
        etPhone = findViewById(R.id.et_account_phone);
        etAddress = findViewById(R.id.et_account_address);

        Button btnUpdate = findViewById(R.id.btn_update_account);
        if (btnUpdate != null) {
            btnUpdate.setOnClickListener(v -> Toast.makeText(this, "Chưa có API cập nhật thông tin", Toast.LENGTH_SHORT).show());
        }

        Button btnChangePass = findViewById(R.id.btn_change_password);
        if (btnChangePass != null) {
            btnChangePass.setOnClickListener(v -> Toast.makeText(this, "Chưa có API đổi mật khẩu", Toast.LENGTH_SHORT).show());
        }

        loadProfile();
    }

    private void loadProfile() {
        AccountService service = ApiClient.createService(this, AccountService.class);
        service.toi().enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    Toast.makeText(AccountActivity.this, "Không tải được thông tin", Toast.LENGTH_SHORT).show();
                    return;
                }

                JsonObject data = extractUser(response.body());
                if (data == null) {
                    Toast.makeText(AccountActivity.this, "Không có dữ liệu", Toast.LENGTH_SHORT).show();
                    return;
                }

                String name = getString(data, "hoTen", "ten", "name");
                String email = getString(data, "email");
                String phone = getString(data, "soDienThoai", "phone");
                String address = getString(data, "diaChi", "address");

                if (etName != null) etName.setText(name);
                if (etEmail != null) etEmail.setText(email);
                if (etPhone != null) etPhone.setText(phone);
                if (etAddress != null) etAddress.setText(address);
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(AccountActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private JsonObject extractUser(JsonObject body) {
        if (body == null) return null;
        if (body.has("data") && body.get("data").isJsonObject()) {
            return body.getAsJsonObject("data");
        }
        return body;
    }

    private String getString(JsonObject obj, String... keys) {
        if (obj == null || keys == null) return "";
        for (String k : keys) {
            if (k == null) continue;
            if (obj.has(k) && !obj.get(k).isJsonNull()) {
                try {
                    return obj.get(k).getAsString();
                } catch (Exception ignored) {
                }
            }
        }
        return "";
    }
}
