package com.gridgame.model.dto;

import lombok.Data;

@Data
public class UserJoinRequest {
    private String id;
    private String name;
    private String color;
}
