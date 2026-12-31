package vip.eladmin.shop;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.util.UriUtils;
import vip.eladmin.common.config.properties.FileProperties;
import vip.eladmin.common.exception.BadRequestException;
import vip.eladmin.common.utils.FileUtil;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Locale;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/shop")
public class ShopImageController {
    private final FileProperties files;

    @PostMapping("/product-images")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("@el.check('shopProduct:edit')")
    public UploadedImage upload(@RequestParam("file") MultipartFile file) {
        return storeImage(file);
    }

    @PostMapping("/featured/images")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("@el.check('shopFeatured:edit')")
    public UploadedImage uploadBanner(@RequestParam("file") MultipartFile file) {
        return storeImage(file);
    }

    private UploadedImage storeImage(MultipartFile file) {
        FileUtil.checkSize(10, file.getSize());
        String extension = FileUtil.getUploadExtension(file.getOriginalFilename()).toLowerCase(Locale.ROOT);
        try (InputStream stream = file.getInputStream()) {
            String signature = HexFormat.of().formatHex(stream.readNBytes(16));
            boolean recognized = switch (extension) {
                case "jpg", "jpeg" -> signature.startsWith("ffd8ff");
                case "png" -> signature.startsWith("89504e470d0a1a0a");
                case "webp" -> signature.length() >= 24 && signature.startsWith("52494646")
                        && signature.regionMatches(16, "57454250", 0, 8);
                default -> false;
            };
            if (!recognized) throw new BadRequestException("请选择 JPG、PNG 或 WebP 图片");
        } catch (IOException ex) {
            throw new BadRequestException("无法读取图片");
        }
        File stored = FileUtil.upload(file, files.getPath().getPath(), "shop-products");
        return new UploadedImage("/file/shop-products/" + UriUtils.encodePathSegment(stored.getName(), StandardCharsets.UTF_8));
    }

    public record UploadedImage(String url) {}
}
