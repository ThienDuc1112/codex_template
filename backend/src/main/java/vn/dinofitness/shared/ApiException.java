package vn.dinofitness.shared;

public class ApiException extends RuntimeException {
    public final int status;
    public final String code;

    public ApiException(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static ApiException notFound() {
        return new ApiException(404, "NOT_FOUND", "Không tìm thấy dữ liệu.");
    }

    public static ApiException conflict(String message) {
        return new ApiException(409, "CONFLICT", message);
    }

    public static ApiException invalid(String message) {
        return new ApiException(400, "VALIDATION", message);
    }
}
