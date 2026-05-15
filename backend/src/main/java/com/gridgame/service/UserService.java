package com.gridgame.service;

import com.gridgame.model.User;
import com.gridgame.model.dto.OnlineUserDto;
import com.gridgame.model.dto.UserJoinRequest;
import com.gridgame.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // In-memory store of currently online users: userId -> dto
    private final Map<String, OnlineUserDto> onlineUsers = new ConcurrentHashMap<>();

    @Transactional
    public User registerOrUpdateUser(UserJoinRequest request) {
        User user = userRepository.findById(request.getId()).orElseGet(() -> {
            User newUser = new User();
            newUser.setId(request.getId());
            newUser.setBlocksClaimed(0);
            newUser.setCreatedAt(LocalDateTime.now());
            return newUser;
        });
        user.setName(request.getName());
        user.setColor(request.getColor());
        user.setLastActive(LocalDateTime.now());
        return userRepository.save(user);
    }

    public void addOnlineUser(String userId, String name, String color) {
        onlineUsers.put(userId, new OnlineUserDto(userId, name, color));
    }

    public void removeOnlineUser(String userId) {
        onlineUsers.remove(userId);
    }

    public List<OnlineUserDto> getOnlineUsers() {
        return List.copyOf(onlineUsers.values());
    }

    public int getOnlineCount() {
        return onlineUsers.size();
    }

    public List<User> getLeaderboard() {
        return userRepository.findTopUsersByBlocksClaimed()
                .stream()
                .limit(10)
                .collect(Collectors.toList());
    }

    @Transactional
    public void incrementUserBlockCount(String userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setBlocksClaimed(user.getBlocksClaimed() + 1);
            user.setLastActive(LocalDateTime.now());
            userRepository.save(user);
        });
    }

    @Transactional
    public void decrementUserBlockCount(String userId) {
        if (userId == null) return;
        userRepository.findById(userId).ifPresent(user -> {
            user.setBlocksClaimed(Math.max(0, user.getBlocksClaimed() - 1));
            userRepository.save(user);
        });
    }
}
