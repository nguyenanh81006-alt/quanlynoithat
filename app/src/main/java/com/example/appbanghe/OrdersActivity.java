package com.example.appbanghe;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.appbanghe.network.ApiClient;
import com.example.appbanghe.network.services.OrderService;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.Gson;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import okhttp3.ResponseBody;

public class OrdersActivity extends AppCompatActivity {

    private View emptyContainer;
    private View contentContainer;
    private OrdersAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_orders);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.orders_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        View btnBack = findViewById(R.id.btn_back);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        emptyContainer = findViewById(R.id.empty_container);
        contentContainer = findViewById(R.id.content_container);

        RecyclerView rv = findViewById(R.id.rv_orders);
        adapter = new OrdersAdapter(this);
        adapter.setListener(orderId -> showOrderDetailDialog(orderId));
        rv.setLayoutManager(new LinearLayoutManager(this));
        rv.setAdapter(adapter);

        loadOrders();
    }

    private void loadOrders() {
        OrderService service = ApiClient.createService(this, OrderService.class);
        service.danhSachDonHangCuaToi().enqueue(new Callback<JsonElement>() {
            @Override
            public void onResponse(Call<JsonElement> call, Response<JsonElement> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    Toast.makeText(OrdersActivity.this, "Không tải được đơn hàng", Toast.LENGTH_SHORT).show();
                    showEmpty();
                    return;
                }

                JsonArray items = extractList(response.body());
                if (items == null || items.size() == 0) {
                    showEmpty();
                    return;
                }

                adapter.setItems(items);
                showContent();
            }

            @Override
            public void onFailure(Call<JsonElement> call, Throwable t) {
                Toast.makeText(OrdersActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                showEmpty();
            }
        });
    }

    private void showEmpty() {
        if (emptyContainer != null) emptyContainer.setVisibility(View.VISIBLE);
        if (contentContainer != null) contentContainer.setVisibility(View.GONE);
    }

    private void showContent() {
        if (emptyContainer != null) emptyContainer.setVisibility(View.GONE);
        if (contentContainer != null) contentContainer.setVisibility(View.VISIBLE);
    }

    private JsonArray extractList(JsonElement body) {
        if (body == null || body.isJsonNull()) return null;

        if (body.isJsonArray()) {
            return body.getAsJsonArray();
        }

        if (!body.isJsonObject()) {
            return null;
        }

        JsonObject obj = body.getAsJsonObject();
        if (obj.has("danhSach") && obj.get("danhSach").isJsonArray()) {
            return obj.getAsJsonArray("danhSach");
        }
        if (obj.has("items") && obj.get("items").isJsonArray()) {
            return obj.getAsJsonArray("items");
        }
        if (obj.has("data")) {
            JsonElement data = obj.get("data");
            if (data != null && data.isJsonArray()) {
                return data.getAsJsonArray();
            }
            if (data != null && data.isJsonObject()) {
                JsonObject dataObj = data.getAsJsonObject();
                if (dataObj.has("danhSach") && dataObj.get("danhSach").isJsonArray()) {
                    return dataObj.getAsJsonArray("danhSach");
                }
                if (dataObj.has("items") && dataObj.get("items").isJsonArray()) {
                    return dataObj.getAsJsonArray("items");
                }
            }
        }

        return null;
    }

    private void showOrderDetailDialog(String orderId) {
        if (orderId == null || orderId.trim().isEmpty()) {
            return;
        }

        View v = LayoutInflater.from(this).inflate(R.layout.dialog_order_detail, null, false);

        ImageView btnClose = v.findViewById(R.id.btn_close);
        TextView tvId = v.findViewById(R.id.tv_detail_order_id);
        TextView tvDate = v.findViewById(R.id.tv_detail_date);
        TextView tvStatus = v.findViewById(R.id.tv_detail_order_status);
        TextView tvPayment = v.findViewById(R.id.tv_detail_payment);
        TextView tvPhone = v.findViewById(R.id.tv_detail_phone);
        TextView tvAddress = v.findViewById(R.id.tv_detail_address);
        TextView tvTotal = v.findViewById(R.id.tv_detail_total);
        Button btnConfirm = v.findViewById(R.id.btn_confirm_received);

        if (tvId != null) tvId.setText(orderId);

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(v)
                .create();

        if (btnClose != null) {
            btnClose.setOnClickListener(x -> dialog.dismiss());
        }

        if (btnConfirm != null) {
            btnConfirm.setOnClickListener(x -> confirmReceived(orderId, dialog));
        }

        dialog.show();

        OrderService service = ApiClient.createService(this, OrderService.class);
        service.chiTietDonHang(orderId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    String msg = extractErrorMessage(response);
                    Toast.makeText(OrdersActivity.this, msg.isEmpty() ? ("Không tải được chi tiết: HTTP " + response.code()) : msg, Toast.LENGTH_SHORT).show();
                    return;
                }

                JsonObject data = extractObject(response.body());
                String ngayTao = getString(data, "ngayTao", "ngay_tao", "createdAt");
                String trangThai = getString(data, "trangThaiDonHang", "trang_thai_don_hang", "trangThai");
                String diaChi = getString(data, "diaChiGiaoHang", "dia_chi_giao_hang", "diaChi");
                String sdt = "";
                if (data.has("khachHang") && data.get("khachHang").isJsonObject()) {
                    sdt = getString(data.getAsJsonObject("khachHang"), "soDienThoai", "so_dien_thoai", "phone");
                }

                if (tvDate != null) tvDate.setText(ngayTao);
                if (tvAddress != null) tvAddress.setText(diaChi);
                if (tvPhone != null) tvPhone.setText(sdt);
                if (tvTotal != null) tvTotal.setText(formatMoney(getLong(data, "tongTien", "tong_tien")));

                if (tvStatus != null) {
                    tvStatus.setText(toOrderStatusLabel(trangThai));
                    applyOrderStatusStyle(tvStatus, trangThai);
                }

                if (btnConfirm != null) {
                    btnConfirm.setVisibility("DA_GIAO_CHO_XAC_NHAN".equals(trangThai) ? View.VISIBLE : View.GONE);
                }
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(OrdersActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });

        service.trangThaiThanhToan(orderId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    return;
                }
                JsonObject data = extractObject(response.body());
                String method = getString(data, "phuongThucThanhToan", "phuong_thuc_thanh_toan");
                String status = getString(data, "trangThaiThanhToan", "trang_thai_thanh_toan");
                String methodLabel = method.equals("VISA") ? "Thẻ (VISA)" : (method.equals("COD") ? "Tiền mặt (COD)" : method);
                String payLabel = toPaymentStatusLabel(status);
                if (tvPayment != null) {
                    tvPayment.setText(methodLabel + (payLabel.isEmpty() ? "" : (" - " + payLabel)));
                }
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
            }
        });
    }

    private void confirmReceived(String orderId, AlertDialog dialog) {
        OrderService service = ApiClient.createService(this, OrderService.class);
        service.xacNhanDaNhan(orderId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful()) {
                    String msg = extractErrorMessage(response);
                    Toast.makeText(OrdersActivity.this, msg.isEmpty() ? ("Xác nhận thất bại: HTTP " + response.code()) : msg, Toast.LENGTH_SHORT).show();
                    return;
                }
                Toast.makeText(OrdersActivity.this, "Đã xác nhận nhận hàng", Toast.LENGTH_SHORT).show();
                if (dialog != null) dialog.dismiss();
                loadOrders();
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(OrdersActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private JsonObject extractObject(JsonObject body) {
        if (body == null) return new JsonObject();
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

    private long getLong(JsonObject obj, String... keys) {
        if (obj == null || keys == null) return 0;
        for (String k : keys) {
            if (k == null) continue;
            if (obj.has(k) && !obj.get(k).isJsonNull()) {
                try {
                    return obj.get(k).getAsLong();
                } catch (Exception e) {
                    try {
                        return Long.parseLong(obj.get(k).getAsString());
                    } catch (Exception ignored) {
                    }
                }
            }
        }
        return 0;
    }

    private String formatMoney(long vnd) {
        if (vnd <= 0) return "0đ";
        java.text.NumberFormat nf = java.text.NumberFormat.getInstance(new java.util.Locale("vi", "VN"));
        return nf.format(vnd) + "đ";
    }

    private void applyOrderStatusStyle(TextView tv, String status) {
        if (tv == null) return;
        String s = status == null ? "" : status.trim();
        if (s.equals("THANH_CONG")) {
            tv.setBackgroundResource(R.drawable.bg_badge_green);
            tv.setTextColor(0xFF166534);
            return;
        }
        if (s.equals("HUY") || s.equals("HOAN_DON")) {
            tv.setBackgroundResource(R.drawable.bg_badge_red);
            tv.setTextColor(0xFF991B1B);
            return;
        }
        tv.setBackgroundResource(R.drawable.bg_badge_yellow);
        tv.setTextColor(0xFF92400E);
    }

    private String toOrderStatusLabel(String status) {
        if (status == null) return "-";
        switch (status) {
            case "CHO_XAC_NHAN":
                return "Chờ xử lý";
            case "DA_XAC_NHAN":
                return "Đã xác nhận";
            case "DANG_GIAO":
                return "Đang giao";
            case "DA_GIAO_CHO_XAC_NHAN":
                return "Chờ xác nhận";
            case "THANH_CONG":
                return "Thành công";
            case "HUY":
                return "Đã hủy";
            case "HOAN_DON":
                return "Hoàn đơn";
            default:
                return status;
        }
    }

    private String toPaymentStatusLabel(String status) {
        if (status == null) return "";
        switch (status) {
            case "CHUA_THANH_TOAN":
                return "Chưa thanh toán";
            case "DA_THANH_TOAN":
                return "Đã thanh toán";
            case "DA_HOAN_TIEN":
                return "Đã hoàn tiền";
            default:
                return status;
        }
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
                String msg = getString(obj, "message");
                if (!msg.isEmpty()) return msg;
            }
            return raw;
        } catch (Exception ignored) {
            return "";
        }
    }
}
