package com.renanrs.allctivities.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenAPIConfig {
    @Bean
    public OpenAPI allctivitiesOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("ALLctivities API - Bootcamp SysMap Full Stack 2026")
                        .version("1.0")
                        .description("Documentação oficial da API do projeto ALLctivities")
                )
                .components(new Components()
                        .addSecuritySchemes("bearer-key", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                        )
                );
    }
}
