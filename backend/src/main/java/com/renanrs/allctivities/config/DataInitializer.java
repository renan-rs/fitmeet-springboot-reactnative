package com.renanrs.allctivities.config;

import com.renanrs.allctivities.entity.ActivityType;
import com.renanrs.allctivities.repository.ActivityTypeRepository;
import com.renanrs.allctivities.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final S3Service s3Service;
    private final ActivityTypeRepository activityTypeRepository;

    private static final String PNG = "image/png";
    private static final String JPG = "image/jpeg";

    record TypeSeed(String name, String description, String imagePath) {}

    private static final List<TypeSeed> TYPE_SEEDS = List.of(
            new TypeSeed("Caminhada", "Atividades de caminhada ao ar livre",
                    "seed/types/activity_caminhada_01.jpg"),
            new TypeSeed("Esportes Radicais", "Atividades de esportes radicais e adrenalina",
                    "seed/types/activity_esportes_radicais_01.jpg"),
            new TypeSeed("Estudos", "Atividades voltadas ao aprendizado e estudos",
                    "seed/types/activity_estudos_01.jpg"),
            new TypeSeed("Futebol", "Partidas e treinos de futebol",
                    "seed/types/activity_futebol_01.jpg"),
            new TypeSeed("Inclusão", "Atividades voltadas à inclusão social",
                    "seed/types/activity_inclusao_01.jpg"),
            new TypeSeed("Infantil", "Atividades recreativas para crianças",
                    "seed/types/activity_infantil_01.jpg"),
            new TypeSeed("Terceira Idade", "Atividades voltadas para a terceira idade",
                    "seed/types/activity_terceira_idade_01.jpg")
    );

    private static final List<String> ACHIEVEMENT_CRITERIA = List.of(
            "FIRST_AVATAR",
            "FIRST_LEVEL_UP",
            "FIRST_CHECK_IN",
            "FIRST_ACTIVITY_CREATED",
            "FIRST_ACTIVITY_CONCLUDED"
    );

    @Override
    public void run(ApplicationArguments args) throws Exception {
        uploadDefaultAvatar();
        uploadAchievementImages();
        seedActivityTypes();
    }

    private void uploadDefaultAvatar() throws IOException {
        byte[] bytes = readResource("seed/defaults/default-avatar.png");
        s3Service.uploadImage("defaults/default-avatar.png", bytes, PNG);
    }

    private void uploadAchievementImages() throws IOException {
        for (String criterion : ACHIEVEMENT_CRITERIA) {
            byte[] bytes = readResource("seed/achievements/" + criterion + ".png");
            s3Service.uploadImage("achievements/" + criterion + ".png", bytes, PNG);
        }
    }

    private void seedActivityTypes() throws IOException {
        boolean shouldSeedDb = activityTypeRepository.count() == 0;
        for (TypeSeed seed : TYPE_SEEDS) {
            byte[] bytes = readResource(seed.imagePath());
            String fileName = "types/" + seed.imagePath().substring(seed.imagePath().lastIndexOf('/') + 1);
            String imageUrl = s3Service.uploadImage(fileName, bytes, JPG);
            if (shouldSeedDb) {
                ActivityType type = new ActivityType();
                type.setName(seed.name());
                type.setDescription(seed.description());
                type.setImage(imageUrl);
                activityTypeRepository.save(type);
            }
        }
    }

    private byte[] readResource(String path) throws IOException {
        return new ClassPathResource(path).getInputStream().readAllBytes();
    }
}
