package com.renanrs.allctivities.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.xp")
public class XpProperties {
    private int checkIn;
    private int creatorCheckIn;
    private int concludeActivity;
    private int perLevel;
}
