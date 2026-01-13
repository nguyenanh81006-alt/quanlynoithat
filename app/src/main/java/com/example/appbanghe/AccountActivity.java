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
import com.example.appbanghe.network.dto.ChangePasswordRequest;
import com.example.appbanghe.network.dto.UpdateProfileRequest;
import com.example.appbanghe.network.services.AccountService;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import okhttp3.ResponseBody;

public class AccountActivity extends AppCompatActivity {

    private EditText etName;
    private EditText etEmail;
    private EditText etPhone;
    private EditText etAddress;

    private EditText etOldPassword;
    private EditText etNewPassword;
    private EditText etConfirmPassword;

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

        etOldPassword = findViewById(R.id.et_old_password);
        etNewPassword = findViewById(R.id.et_new_password);
        etConfirmPassword = findViewById(R.id.et_confirm_password);

        Button btnUpdate = findViewById(R.id.btn_update_account);
        if (btnUpdate != null) {
            btnUpdate.setOnClickListener(v -> doUpdateProfile());
        }

        Button btnChangePass = findViewById(R.id.btn_change_password);
        if (btnChangePass != null) {
            btnChangePass.setOnClickListener(v -> doChangePassword());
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

                String name = getString(data, "hoTen", "ho_ten", "ten", "name");
                String email = getString(data, "email");
                String phone = getString(data, "soDienThoai", "so_dien_thoai", "phone");
                String address = getString(data, "diaChi", "dia_chi", "diachi", "address");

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

    private void doUpdateProfile() {
        String hoTen = etName == null ? "" : String.valueOf(etName.getText()).trim();
        String soDienThoai = etPhone == null ? "" : String.valueOf(etPhone.getText()).trim();
        String diaChi = etAddress == null ? "" : String.valueOf(etAddress.getText()).trim();

        UpdateProfileRequest body = new UpdateProfileRequest(
                hoTen.isEmpty() ? null : hoTen,
                soDienThoai.isEmpty() ? null : soDienThoai,
                diaChi.isEmpty() ? null : diaChi
        );

        AccountService service = ApiClient.createService(this, AccountService.class);
        service.capNhatToi(body).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful()) {
                    String msg = extractMessage(response.body());
                    if (msg.isEmpty()) {
                        msg = extractErrorMessage(response);
                    }
                    Toast.makeText(AccountActivity.this, msg.isEmpty() ? ("Cập nhật thất bại: HTTP " + response.code()) : msg, Toast.LENGTH_SHORT).show();
                    return;
                }
                Toast.makeText(AccountActivity.this, "Cập nhật thông tin thành công", Toast.LENGTH_SHORT).show();

                JsonObject updated = extractUser(response.body());
                if (updated != null) {
                    String name2 = getString(updated, "hoTen", "ho_ten", "ten", "name");
                    String phone2 = getString(updated, "soDienThoai", "so_dien_thoai", "phone");
                    String address2 = getString(updated, "diaChi", "dia_chi", "diachi", "address");
                    if (etName != null && !name2.isEmpty()) etName.setText(name2);
                    if (etPhone != null && !phone2.isEmpty()) etPhone.setText(phone2);
                    if (etAddress != null) etAddress.setText(address2);
                } else {
                    if (etName != null) etName.setText(hoTen);
                    if (etPhone != null) etPhone.setText(soDienThoai);
                    if (etAddress != null) etAddress.setText(diaChi);
                }

                loadProfile();
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(AccountActivity.this, "Lỗi cập nhật: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void doChangePassword() {
        String matKhauCu = etOldPassword == null ? "" : String.valueOf(etOldPassword.getText());
        String matKhauMoi = etNewPassword == null ? "" : String.valueOf(etNewPassword.getText());
        String xacNhan = etConfirmPassword == null ? "" : String.valueOf(etConfirmPassword.getText());

        matKhauCu = matKhauCu.trim();
        matKhauMoi = matKhauMoi.trim();
        xacNhan = xacNhan.trim();

        if (matKhauCu.isEmpty() || matKhauMoi.isEmpty() || xacNhan.isEmpty()) {
            Toast.makeText(this, "matKhauCu, matKhauMoi, xacNhanMatKhau là bắt buộc", Toast.LENGTH_SHORT).show();
            return;
        }

        if (matKhauMoi.length() < 6) {
            Toast.makeText(this, "Mật khẩu mới phải ít nhất 6 ký tự", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!matKhauMoi.equals(xacNhan)) {
            Toast.makeText(this, "Xác nhận mật khẩu không khớp", Toast.LENGTH_SHORT).show();
            return;
        }

        AccountService service = ApiClient.createService(this, AccountService.class);
        service.doiMatKhau(new ChangePasswordRequest(matKhauCu, matKhauMoi, xacNhan)).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful()) {
                    String msg = extractMessage(response.body());
                    if (msg.isEmpty()) {
                        msg = extractErrorMessage(response);
                    }
                    if (msg.isEmpty()) {
                        msg = "Đổi mật khẩu thất bại: HTTP " + response.code();
                    }
                    Toast.makeText(AccountActivity.this, msg, Toast.LENGTH_SHORT).show();
                    return;
                }

                String msg = extractMessage(response.body());
                Toast.makeText(AccountActivity.this, msg.isEmpty() ? "Đổi mật khẩu thành công" : msg, Toast.LENGTH_SHORT).show();

                if (etOldPassword != null) etOldPassword.setText(null);
                if (etNewPassword != null) etNewPassword.setText(null);
                if (etConfirmPassword != null) etConfirmPassword.setText(null);
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(AccountActivity.this, "Lỗi đổi mật khẩu: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private JsonObject extractUser(JsonObject body) {
        if (body == null) return null;
        if (body.has("data") && body.get("data").isJsonObject()) {
            JsonObject data = body.getAsJsonObject("data");
            if (data.has("user") && data.get("user").isJsonObject()) {
                return data.getAsJsonObject("user");
            }
            if (data.has("taiKhoan") && data.get("taiKhoan").isJsonObject()) {
                return data.getAsJsonObject("taiKhoan");
            }
            if (data.has("tai_khoan") && data.get("tai_khoan").isJsonObject()) {
                return data.getAsJsonObject("tai_khoan");
            }
            return data;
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

    private String extractMessage(JsonObject body) {
        if (body == null) {
            return "";
        }
        if (body.has("message") && !body.get("message").isJsonNull()) {
            try {
                return body.get("message").getAsString();
            } catch (Exception ignored) {
            }
        }
        if (body.has("data") && body.get("data").isJsonObject()) {
            JsonObject data = body.getAsJsonObject("data");
            if (data.has("message") && !data.get("message").isJsonNull()) {
                try {
                    return data.get("message").getAsString();
                } catch (Exception ignored) {
                }
            }
        }
        return "";
    }

    private String extractErrorMessage(Response<?> response) {
        if (response == null) return "";
        try {
            ResponseBody err = response.errorBody();
            if (err == null) return "";
            String raw = err.string();
            if (raw == null || raw.trim().isEmpty()) return "";

            JsonElement el = new Gson().fromJson(raw, JsonElement.class);
            if (el != null && el.isJsonObject()) {
                JsonObject obj = el.getAsJsonObject();
                String msg = extractMessage(obj);
                if (!msg.isEmpty()) return msg;
            }
            return raw;
        } catch (Exception ignored) {
            return "";
        }
    }
}
