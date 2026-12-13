package vn.dinofitness.content;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SiteContentController {
    record Image(String src,String alt,String caption,int width,int height) {}
    record SiteContent(String brandName,String introduction,String facebookUrl,String consentVersion,List<Image> gallery) {}

    @GetMapping("/api/v1/public/site-content")
    SiteContent content() {
        return new SiteContent("Dino Fitness",
            "Khám phá Dino Fitness và bắt đầu hành trình tập luyện của bạn. Để được tư vấn về CLB và gói tập phù hợp, hãy để lại thông tin liên hệ.",
            "https://www.facebook.com/dinofitnessvn","contact-v1",List.of(
                new Image("/club/dino-club-01.jpg","Tư liệu Dino Fitness: hình huấn luyện và poster Black Friday", "Tư liệu truyền thông Dino Fitness · Black Friday",206,206),
                new Image("/club/dino-club-02.jpg","Tư liệu Dino Fitness: poster giới thiệu các hoạt động tập luyện", "Tư liệu truyền thông Dino Fitness · Hoạt động tập luyện",206,206)));
    }
}
