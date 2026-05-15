package com.gridgame.controller;

import com.gridgame.model.User;
import com.gridgame.model.dto.ClaimRequest;
import com.gridgame.model.dto.ClaimResponse;
import com.gridgame.model.dto.OnlineUserDto;
import com.gridgame.model.dto.UserJoinRequest;
import com.gridgame.service.GridService;
import com.gridgame.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Controller
@RequiredArgsConstructor
@Slf4j
public class GridWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final GridService gridService;
    private final UserService userService;

    // sessionId -> UserJoinRequest (for disconnect cleanup)
    private final Map<String, UserJoinRequest> sessionUserMap = new ConcurrentHashMap<>();

    /**
     * Client sends to /app/join
     * Server registers user and broadcasts updated online list
     */
    @MessageMapping("/join")
    public void handleJoin(@Payload UserJoinRequest request,
                           SimpMessageHeaderAccessor headerAccessor) {
        String sessionId = headerAccessor.getSessionId();
        sessionUserMap.put(sessionId, request);

        // Persist/update in DB
        userService.registerOrUpdateUser(request);

        // Track as online
        userService.addOnlineUser(request.getId(), request.getName(), request.getColor());

        log.info("User joined: {} ({})", request.getName(), request.getId());

        // Broadcast updated online users list
        broadcastOnlineUsers();
    }

    /**
     * Client sends to /app/claim
     * Server processes claim and broadcasts result to /topic/grid
     */
    @MessageMapping("/claim")
    public void handleClaim(@Payload ClaimRequest request,
                            SimpMessageHeaderAccessor headerAccessor) {
        // Look up user info from session map
        String sessionId = headerAccessor.getSessionId();
        UserJoinRequest userInfo = sessionUserMap.get(sessionId);

        String userName = userInfo != null ? userInfo.getName() : "Unknown";
        String userColor = userInfo != null ? userInfo.getColor() : "#888888";

        ClaimResponse response = gridService.claimBlock(request, userName, userColor);

        if (response.isSuccess()) {
            // Broadcast the updated block to ALL clients
            messagingTemplate.convertAndSend("/topic/grid", response);

            // Broadcast updated leaderboard
            broadcastLeaderboard();

            log.info("Block {} claimed by {}", request.getBlockId(), userName);
        } else {
            // Send error only to requester via personal queue
            messagingTemplate.convertAndSend("/topic/grid", response);
            log.warn("Claim failed for {}: {}", userName, response.getMessage());
        }
    }

    /**
     * Fires when a WebSocket session disconnects
     */
    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        UserJoinRequest userInfo = sessionUserMap.remove(sessionId);

        if (userInfo != null) {
            userService.removeOnlineUser(userInfo.getId());
            log.info("User disconnected: {} ({})", userInfo.getName(), userInfo.getId());
            broadcastOnlineUsers();
        }
    }

    private void broadcastOnlineUsers() {
        List<OnlineUserDto> onlineUsers = userService.getOnlineUsers();
        messagingTemplate.convertAndSend("/topic/users", onlineUsers);
    }

    private void broadcastLeaderboard() {
        List<User> leaderboard = userService.getLeaderboard();
        messagingTemplate.convertAndSend("/topic/leaderboard", leaderboard);
    }
}
