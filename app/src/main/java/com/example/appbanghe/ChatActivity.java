package com.example.appbanghe;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.appbanghe.network.ApiClient;
import com.example.appbanghe.network.dto.ChatMessageRequest;
import com.example.appbanghe.network.dto.CreateChatRequest;
import com.example.appbanghe.network.services.ChatService;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ChatActivity extends AppCompatActivity {

    private static final String CHAT_PREFS = "chat_prefs";
    private static final String KEY_CHAT_ID = "chat_id";

    private View emptyText;
    private RecyclerView rv;
    private ChatMessageAdapter adapter;
    private EditText input;

    private Long chatId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_chat);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.chat_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        View btnBack = findViewById(R.id.btn_back);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        emptyText = findViewById(R.id.tv_empty);
        rv = findViewById(R.id.rv_chat);
        input = findViewById(R.id.et_message);

        adapter = new ChatMessageAdapter(this);
        rv.setLayoutManager(new LinearLayoutManager(this));
        rv.setAdapter(adapter);

        ImageButton btnSend = findViewById(R.id.btn_send);
        if (btnSend != null) {
            btnSend.setOnClickListener(v -> onSend());
        }

        chatId = loadChatId();
        if (chatId != null) {
            loadMessages();
        } else {
            showEmpty(true);
        }
    }

    private void onSend() {
        String text = input == null ? "" : String.valueOf(input.getText()).trim();
        if (text.isEmpty()) {
            Toast.makeText(this, "Nhập nội dung", Toast.LENGTH_SHORT).show();
            return;
        }

        if (chatId == null) {
            createChatThenSend(text);
        } else {
            sendMessage(text);
        }
    }

    private void createChatThenSend(String text) {
        ChatService service = ApiClient.createService(this, ChatService.class);
        service.taoChat(new CreateChatRequest()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    Toast.makeText(ChatActivity.this, "Không tạo được chat", Toast.LENGTH_SHORT).show();
                    return;
                }

                Long id = extractChatId(response.body());
                if (id == null) {
                    Toast.makeText(ChatActivity.this, "Không lấy được chatId", Toast.LENGTH_SHORT).show();
                    return;
                }

                chatId = id;
                saveChatId(id);
                sendMessage(text);
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(ChatActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void sendMessage(String text) {
        if (chatId == null) return;

        ChatService service = ApiClient.createService(this, ChatService.class);
        service.guiTinNhan(chatId, new ChatMessageRequest(text)).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful()) {
                    Toast.makeText(ChatActivity.this, "Gửi thất bại", Toast.LENGTH_SHORT).show();
                    return;
                }

                if (input != null) {
                    input.setText(null);
                }

                loadMessages();
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(ChatActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void loadMessages() {
        if (chatId == null) return;

        ChatService service = ApiClient.createService(this, ChatService.class);
        service.danhSachTinNhan(chatId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (!response.isSuccessful() || response.body() == null) {
                    Toast.makeText(ChatActivity.this, "Không tải được tin nhắn", Toast.LENGTH_SHORT).show();
                    showEmpty(true);
                    return;
                }

                JsonArray list = extractList(response.body());
                if (list == null || list.size() == 0) {
                    adapter.setItems(new JsonArray());
                    showEmpty(true);
                    return;
                }

                adapter.setItems(list);
                showEmpty(false);
                rv.scrollToPosition(Math.max(0, adapter.getItemCount() - 1));
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(ChatActivity.this, "Lỗi mạng: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                showEmpty(true);
            }
        });
    }

    private void showEmpty(boolean empty) {
        if (emptyText != null) emptyText.setVisibility(empty ? View.VISIBLE : View.GONE);
        if (rv != null) rv.setVisibility(empty ? View.GONE : View.VISIBLE);
    }

    private Long loadChatId() {
        SharedPreferences prefs = getSharedPreferences(CHAT_PREFS, MODE_PRIVATE);
        long id = prefs.getLong(KEY_CHAT_ID, -1);
        return id > 0 ? id : null;
    }

    private void saveChatId(long id) {
        getSharedPreferences(CHAT_PREFS, MODE_PRIVATE).edit().putLong(KEY_CHAT_ID, id).apply();
    }

    private Long extractChatId(JsonObject body) {
        if (body == null) return null;

        if (body.has("chatId") && !body.get("chatId").isJsonNull()) {
            try {
                return body.get("chatId").getAsLong();
            } catch (Exception ignored) {
            }
        }
        if (body.has("id") && !body.get("id").isJsonNull()) {
            try {
                return body.get("id").getAsLong();
            } catch (Exception ignored) {
            }
        }
        if (body.has("data") && body.get("data").isJsonObject()) {
            JsonObject data = body.getAsJsonObject("data");
            if (data.has("chatId") && !data.get("chatId").isJsonNull()) {
                try {
                    return data.get("chatId").getAsLong();
                } catch (Exception ignored) {
                }
            }
            if (data.has("id") && !data.get("id").isJsonNull()) {
                try {
                    return data.get("id").getAsLong();
                } catch (Exception ignored) {
                }
            }
        }
        return null;
    }

    private JsonArray extractList(JsonObject body) {
        if (body == null) return null;

        if (body.has("danhSach") && body.get("danhSach").isJsonArray()) {
            return body.getAsJsonArray("danhSach");
        }
        if (body.has("items") && body.get("items").isJsonArray()) {
            return body.getAsJsonArray("items");
        }
        if (body.has("data")) {
            JsonElement data = body.get("data");
            if (data != null && data.isJsonArray()) {
                return data.getAsJsonArray();
            }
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
}
