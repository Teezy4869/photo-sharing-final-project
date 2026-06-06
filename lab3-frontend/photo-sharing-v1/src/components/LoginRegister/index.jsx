// Import React và useState.
// useState dùng để lưu dữ liệu thay đổi trong component.
// Ví dụ: nội dung người dùng đang nhập trong ô Login name, Password...
import React, { useState } from "react";

// Import các component giao diện từ Material UI.
// Bản này đã đơn giản hóa, chỉ giữ những component thật sự cần.
import {
  Alert,
  Box,
  Button,
  Divider,
  TextField,
  Typography,
} from "@mui/material";

// Import hàm fetchModel.
// Đây là hàm tự viết trong project để gọi API backend.
// Ví dụ: fetchModel("/admin/login", options)
// thường sẽ gọi tới http://localhost:8081/admin/login
import fetchModel from "../../lib/fetchModelData";

// Component LoginRegister nhận props onLogin.
// onLogin là hàm được truyền từ App.js xuống.
// Khi login thành công, component này gọi onLogin(user)
// để báo cho App.js biết user hiện tại là ai.
function LoginRegister({ onLogin }) {
  // State lưu login name ở form đăng nhập.
  // Giá trị ban đầu là chuỗi rỗng.
  const [loginName, setLoginName] = useState("");

  // State lưu password ở form đăng nhập.
  const [loginPassword, setLoginPassword] = useState("");

  // State lưu dữ liệu form đăng ký.
  // Vì form đăng ký có nhiều ô nhập nên ta dùng object.
  //
  // password2 chỉ dùng để xác nhận lại password ở frontend.
  // Khi gửi lên backend, password2 sẽ bị xóa.
  const [register, setRegister] = useState({
    login_name: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });

  // State lưu thông báo cho người dùng.
  //
  // Ban đầu là null, tức là không hiện thông báo.
  //
  // Khi có lỗi:
  // {
  //   type: "error",
  //   text: "Login failed"
  // }
  //
  // Khi thành công:
  // {
  //   type: "success",
  //   text: "Registration successful..."
  // }
  const [message, setMessage] = useState(null);

  // Hàm xử lý đăng nhập.
  // async vì bên trong có gọi API bằng await.
  const handleLogin = async () => {
    try {
      // Gửi request POST tới backend.
      //
      // Backend nhận:
      // req.body.login_name
      // req.body.password
      //
      // JSON.stringify biến object JavaScript thành JSON string
      // để gửi trong body của request.
      const user = await fetchModel("/admin/login", {
        method: "POST",
        body: JSON.stringify({
          login_name: loginName,
          password: loginPassword,
        }),
      });

      // Nếu login thành công thì xóa message cũ.
      setMessage(null);

      // Gọi hàm onLogin từ App.js.
      // user là object backend trả về.
      //
      // Sau dòng này, App.js có thể:
      // - lưu currentUser
      // - đổi TopBar thành "Hi <firstname>"
      // - cho phép user vào các trang khác
      onLogin(user);
    } catch (error) {
      // Nếu login lỗi, hiện thông báo lỗi.
      //
      // error.message thường đến từ fetchModelData.js.
      // Nếu không có error.message thì hiện "Login failed".
      setMessage({
        type: "error",
        text: error.message || "Login failed",
      });
    }
  };

  // Hàm xử lý đăng ký tài khoản mới.
  const handleRegister = async () => {
    // Kiểm tra password và confirm password có giống nhau không.
    // Đây là kiểm tra ở frontend để tránh gửi dữ liệu sai lên backend.
    if (register.password !== register.password2) {
      setMessage({
        type: "error",
        text: "Passwords do not match",
      });

      // return để dừng hàm ngay tại đây.
      // Nếu không có return, code phía dưới vẫn tiếp tục chạy.
      return;
    }

    try {
      // Copy toàn bộ dữ liệu trong state register sang object mới.
      //
      // Không nên sửa trực tiếp state gốc.
      // Vì vậy ta tạo payload riêng.
      const payload = { ...register };

      // Xóa password2 trước khi gửi lên backend.
      //
      // Backend chỉ cần:
      // login_name, password, first_name, last_name,
      // location, description, occupation.
      //
      // password2 chỉ là ô xác nhận ở frontend.
      delete payload.password2;

      // Gửi request POST /user để tạo tài khoản mới.
      await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Nếu đăng ký thành công, reset form đăng ký về rỗng.
      setRegister({
        login_name: "",
        password: "",
        password2: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });

      // Hiện thông báo thành công.
      setMessage({
        type: "success",
        text: "Registration successful. You can log in now.",
      });
    } catch (error) {
      // Nếu backend báo lỗi, hiện thông báo lỗi.
      //
      // Ví dụ lỗi có thể là:
      // - login_name bị trùng
      // - thiếu first_name
      // - thiếu last_name
      // - thiếu password
      // - backend chưa kết nối MongoDB
      setMessage({
        type: "error",
        text: error.message || "Registration failed",
      });
    }
  };

  // Hàm cập nhật dữ liệu form đăng ký.
  //
  // Đây là dạng "hàm trả về hàm".
  //
  // Ví dụ:
  // updateRegister("first_name")
  //
  // sẽ trả về một hàm:
  // (event) => { ... }
  //
  // Hàm đó được dùng cho onChange của TextField.
  const updateRegister = (field) => (event) => {
    setRegister({
      // Giữ lại toàn bộ dữ liệu cũ trong register.
      ...register,

      // Cập nhật đúng field đang nhập.
      //
      // [field] là computed property name.
      //
      // Ví dụ:
      // field = "first_name"
      //
      // thì dòng này tương đương:
      // first_name: event.target.value
      [field]: event.target.value,
    });
  };

  // Phần return là JSX giao diện.
  // Bản này dùng layout một cột để dễ đọc hơn bản Grid/Card cũ.
  return (
    // Box là container ngoài cùng.
    //
    // sx là cách viết CSS nhanh của Material UI.
    //
    // maxWidth: 520  => chiều rộng tối đa 520px
    // mx: "auto"    => căn giữa theo chiều ngang
    // p: 3          => padding
    <Box sx={{ maxWidth: 520, mx: "auto", p: 3 }}>
      {/* Tiêu đề chính */}
      <Typography variant="h4" gutterBottom>
        Please Login
      </Typography>

      {/*
        Chỉ hiện Alert nếu message khác null.

        Cú pháp:
        {message && (...)}

        Nghĩa là:
        - nếu message có dữ liệu: hiện Alert
        - nếu message là null: không hiện gì
      */}
      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }}>
          {message.text}
        </Alert>
      )}

      {/* Khu vực Login */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Login
        </Typography>

        {/*
          TextField nhập login name.

          fullWidth: chiếm toàn bộ chiều rộng Box.
          margin="normal": tạo khoảng cách dọc đơn giản.
          value={loginName}: giá trị input lấy từ state.
          onChange: khi người dùng gõ thì cập nhật state.

          Đây gọi là controlled component:
          input bị React state kiểm soát.
        */}
        <TextField
          fullWidth
          margin="normal"
          label="Login name"
          value={loginName}
          onChange={(event) => setLoginName(event.target.value)}
        />

        {/*
          TextField nhập password.

          type="password" giúp ẩn ký tự khi nhập.
        */}
        <TextField
          fullWidth
          margin="normal"
          label="Password"
          type="password"
          value={loginPassword}
          onChange={(event) => setLoginPassword(event.target.value)}
        />

        {/*
          Nút Login.

          onClick={handleLogin} nghĩa là:
          khi click thì mới chạy handleLogin.

          Không viết:
          onClick={handleLogin()}

          Vì như vậy hàm sẽ chạy ngay khi component render.
        */}
        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={handleLogin}
        >
          Login
        </Button>

        {/* Gợi ý tài khoản mẫu sau khi chạy npm run load-db */}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Seeded users: ian / pass, ellen / pass, john / pass
        </Typography>
      </Box>

      {/* Đường kẻ phân cách giữa Login và Register */}
      <Divider sx={{ my: 3 }} />

      {/* Khu vực Register */}
      <Box>
        <Typography variant="h5" gutterBottom>
          Register
        </Typography>

        {/*
          Các TextField bên dưới đều theo cùng một mẫu:

          value={register.tên_field}
          onChange={updateRegister("tên_field")}

          Mỗi khi nhập, state register sẽ được cập nhật.
        */}

        <TextField
          fullWidth
          margin="normal"
          label="Login name"
          value={register.login_name}
          onChange={updateRegister("login_name")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Password"
          type="password"
          value={register.password}
          onChange={updateRegister("password")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Confirm password"
          type="password"
          value={register.password2}
          onChange={updateRegister("password2")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="First name"
          value={register.first_name}
          onChange={updateRegister("first_name")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Last name"
          value={register.last_name}
          onChange={updateRegister("last_name")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Location"
          value={register.location}
          onChange={updateRegister("location")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Description"
          value={register.description}
          onChange={updateRegister("description")}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Occupation"
          value={register.occupation}
          onChange={updateRegister("occupation")}
        />

        {/*
          Nút đăng ký.

          Khi click:
          - kiểm tra password và confirm password
          - gửi POST /user
          - nếu thành công thì reset form
        */}
        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={handleRegister}
        >
          Register Me
        </Button>
      </Box>
    </Box>
  );
}

// Export component để App.js hoặc file khác import được.
export default LoginRegister;