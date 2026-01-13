package com.example.appbanghe;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.appbanghe.network.ApiClient;
import com.example.appbanghe.network.SessionManager;
import com.example.appbanghe.network.services.AccountService;
import com.example.appbanghe.network.services.CatalogService;
import com.example.appbanghe.network.services.ProductService;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends AppCompatActivity {

    private DrawerLayout drawerLayout;
    private EditText etSearch;
    private ChipGroup chipGroup;
    private RecyclerView rvProducts;
    private ProductAdapter adapter;

    private Integer selectedCategoryId = null;
    private String keyword = "";
    private int page = 1;
    private final int limit = 6;
    private int totalPages = Integer.MAX_VALUE;
    private boolean isLoading = false;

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

        drawerLayout = findViewById(R.id.drawer_layout);
        etSearch = findViewById(R.id.et_search);
        chipGroup = findViewById(R.id.chip_group_categories);
        rvProducts = findViewById(R.id.rv_products);

        adapter = new ProductAdapter(this, new ProductAdapter.Listener() {
            @Override
            public void onDetail(JsonObject item) {
                Toast.makeText(MainActivity.this, "Xem chi tiết", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onAddToCart(JsonObject item) {
                Toast.makeText(MainActivity.this, "Thêm vào giỏ", Toast.LENGTH_SHORT).show();
            }
        });

        rvProducts.setLayoutManager(new LinearLayoutManager(this));
        rvProducts.setAdapter(adapter);
        rvProducts.addOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrolled(RecyclerView recyclerView, int dx, int dy) {
                if (dy <= 0) {
                    return;
                }
                LinearLayoutManager lm = (LinearLayoutManager) recyclerView.getLayoutManager();
                if (lm == null) {
                    return;
                }
                int last = lm.findLastVisibleItemPosition();
                int total = lm.getItemCount();
                if (!isLoading && page < totalPages && last >= total - 3) {
                    loadNextPage();
                }
            }
        });

        setupDrawerActions();
        setupSearch();

        renderDefaultCategoryChip();
        loadCategories();
        refreshProducts();
    }

    private void setupDrawerActions() {
        ImageButton btnMenu = findViewById(R.id.btn_menu);
        btnMenu.setOnClickListener(v -> drawerLayout.openDrawer(findViewById(R.id.drawer_container)));

        View close = findViewById(R.id.btn_close_drawer);
        if (close != null) {
            close.setOnClickListener(v -> drawerLayout.closeDrawer(findViewById(R.id.drawer_container)));
        }

        View logout = findViewById(R.id.btn_menu_logout);
        if (logout != null) {
            logout.setOnClickListener(v -> doLogout());
        }
    }

    private void setupSearch() {
        etSearch.setOnEditorActionListener((v, actionId, event) -> {
            boolean isSearch = actionId == EditorInfo.IME_ACTION_SEARCH;
            if (!isSearch && event != null) {
                isSearch = event.getKeyCode() == KeyEvent.KEYCODE_ENTER && event.getAction() == KeyEvent.ACTION_DOWN;
            }
            if (isSearch) {
                keyword = String.valueOf(etSearch.getText()).trim();
                refreshProducts();
                return true;
            }
            return false;
        });

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
            }

            @Override
            public void afterTextChanged(Editable s) {
                String v = String.valueOf(s).trim();
                if (v.isEmpty() && !keyword.isEmpty()) {
                    keyword = "";
                    refreshProducts();
                }
            }
        });
    }

    private void renderDefaultCategoryChip() {
        chipGroup.removeAllViews();
        Chip chipAll = new Chip(this);
        chipAll.setText("Tất Cả");
        chipAll.setCheckable(true);
        chipAll.setChecked(true);
        chipAll.setOnClickListener(v -> {
            selectedCategoryId = null;
            refreshProducts();
        });
        chipGroup.addView(chipAll);
    }

    private void loadCategories() {
        CatalogService service = ApiClient.createService(this, CatalogService.class);
        service.getDanhMuc().enqueue(new Callback<JsonArray>() {
            @Override
            public void onResponse(Call<JsonArray> call, Response<JsonArray> response) {
                if (!response.isSuccessful()) {
                    Toast.makeText(MainActivity.this, "Lỗi danh mục: HTTP " + response.code(), Toast.LENGTH_SHORT).show();
                    return;
                }
                JsonArray arr = response.body();
                if (arr == null) {
                    return;
                }
                for (int i = 0; i < arr.size(); i++) {
                    JsonElement el = arr.get(i);
                    if (!el.isJsonObject()) {
                        continue;
                    }
                    JsonObject obj = el.getAsJsonObject();
                    Integer id = getInt(obj, "id");
                    String name = getString(obj, "ten");
                    if (name.isEmpty()) {
                        name = getString(obj, "name");
                    }
                    if (id == null || name.isEmpty()) {
                        continue;
                    }

                    Chip chip = new Chip(MainActivity.this);
                    chip.setText(name);
                    chip.setCheckable(true);
                    chip.setOnClickListener(v -> {
                        selectedCategoryId = id;
                        refreshProducts();
                    });
                    chipGroup.addView(chip);
                }
            }

            @Override
            public void onFailure(Call<JsonArray> call, Throwable t) {
                Toast.makeText(MainActivity.this, "Lỗi danh mục: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void refreshProducts() {
        page = 1;
        totalPages = Integer.MAX_VALUE;
        adapter.setItems(null);
        loadProductsPage(page, true);
    }

    private void loadNextPage() {
        if (page >= totalPages) {
            return;
        }
        loadProductsPage(page + 1, false);
    }

    private void loadProductsPage(int targetPage, boolean replace) {
        isLoading = true;

        ProductService service = ApiClient.createService(this, ProductService.class);
        service.getSanPham(selectedCategoryId, keyword.isEmpty() ? null : keyword, targetPage, limit)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        isLoading = false;
                        if (!response.isSuccessful()) {
                            Toast.makeText(MainActivity.this, "Lỗi sản phẩm: HTTP " + response.code(), Toast.LENGTH_SHORT).show();
                            return;
                        }

                        JsonObject body = response.body();
                        if (body == null) {
                            return;
                        }

                        Integer total = getInt(body, "tongTrang");
                        if (total == null && body.has("data") && body.get("data").isJsonObject()) {
                            total = getInt(body.getAsJsonObject("data"), "tongTrang");
                        }
                        if (total != null && total > 0) {
                            totalPages = total;
                        }

                        JsonArray list = extractProductList(body);
                        java.util.List<JsonObject> parsed = new java.util.ArrayList<>();
                        if (list != null) {
                            for (int i = 0; i < list.size(); i++) {
                                JsonElement el = list.get(i);
                                if (el != null && el.isJsonObject()) {
                                    parsed.add(el.getAsJsonObject());
                                }
                            }
                        }

                        page = targetPage;
                        if (replace) {
                            adapter.setItems(parsed);
                        } else {
                            adapter.appendItems(parsed);
                        }
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        isLoading = false;
                        Toast.makeText(MainActivity.this, "Lỗi sản phẩm: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
    }

    private JsonArray extractProductList(JsonObject body) {
        if (body.has("danhSach") && body.get("danhSach").isJsonArray()) {
            return body.getAsJsonArray("danhSach");
        }
        if (body.has("items") && body.get("items").isJsonArray()) {
            return body.getAsJsonArray("items");
        }
        if (body.has("data")) {
            JsonElement data = body.get("data");
            if (data != null && data.isJsonObject()) {
                JsonObject obj = data.getAsJsonObject();
                if (obj.has("danhSach") && obj.get("danhSach").isJsonArray()) {
                    return obj.getAsJsonArray("danhSach");
                }
                if (obj.has("items") && obj.get("items").isJsonArray()) {
                    return obj.getAsJsonArray("items");
                }
            }
        }
        return null;
    }

    private void doLogout() {
        AccountService service = ApiClient.createService(this, AccountService.class);
        service.dangXuat().enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                new SessionManager(MainActivity.this).clear();
                Toast.makeText(MainActivity.this, "Đã đăng xuất", Toast.LENGTH_SHORT).show();
                startActivity(new Intent(MainActivity.this, AuthActivity.class));
                finish();
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                new SessionManager(MainActivity.this).clear();
                startActivity(new Intent(MainActivity.this, AuthActivity.class));
                finish();
            }
        });
    }

    private static String getString(JsonObject obj, String key) {
        if (obj == null || !obj.has(key)) {
            return "";
        }
        JsonElement el = obj.get(key);
        if (el == null || el.isJsonNull()) {
            return "";
        }
        try {
            return el.getAsString();
        } catch (Exception e) {
            return "";
        }
    }

    private static Integer getInt(JsonObject obj, String key) {
        if (obj == null || !obj.has(key)) {
            return null;
        }
        JsonElement el = obj.get(key);
        if (el == null || el.isJsonNull()) {
            return null;
        }
        try {
            return el.getAsInt();
        } catch (Exception e) {
            try {
                return Integer.parseInt(el.getAsString());
            } catch (Exception ignored) {
                return null;
            }
        }
    }
}