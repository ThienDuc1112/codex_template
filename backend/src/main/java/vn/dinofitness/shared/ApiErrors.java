package vn.dinofitness.shared;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<?> missing(NoResourceFoundException error) {
        return ResponseEntity.status(404).body(Map.of("code", "NOT_FOUND", "message", "Không tìm thấy dữ liệu."));
    }
    @ExceptionHandler(ApiException.class)
    ResponseEntity<?> application(ApiException error) {
        return ResponseEntity.status(error.status).body(Map.of("code", error.code, "message", error.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<?> validation(MethodArgumentNotValidException error) {
        var fields = error.getBindingResult().getFieldErrors().stream()
            .map(field -> Map.of("field", field.getField(), "message", switch (field.getCode() == null ? "" : field.getCode()) {
                case "NotBlank", "NotNull" -> "Vui lòng nhập thông tin bắt buộc.";
                case "AssertTrue" -> "Vui lòng xác nhận đồng ý.";
                case "Size" -> "Độ dài thông tin vượt giới hạn cho phép.";
                case "Min", "Max", "PositiveOrZero", "Pattern" -> "Giá trị hoặc định dạng không hợp lệ.";
                default -> "Vui lòng kiểm tra lại thông tin.";
            })).toList();
        return ResponseEntity.badRequest().body(Map.of("code", "VALIDATION", "message", "Vui lòng kiểm tra thông tin.", "fieldErrors", fields));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<?> malformed(Exception error) {
        return ResponseEntity.badRequest().body(Map.of("code", "VALIDATION", "message", "Dữ liệu gửi lên không hợp lệ."));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> constraint(DataIntegrityViolationException error) {
        return ResponseEntity.status(409).body(Map.of("code", "CONFLICT", "message", "Dữ liệu trùng hoặc không còn hợp lệ. Vui lòng tải lại."));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<?> unexpected(Exception error) {
        return ResponseEntity.status(500).body(Map.of("code", "UNAVAILABLE", "message", "Chưa thể xử lý yêu cầu. Vui lòng thử lại."));
    }
}
