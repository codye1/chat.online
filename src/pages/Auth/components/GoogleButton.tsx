import { GoogleLogin } from "@react-oauth/google";
import { useGoogleLoginMutation } from "@api/slices/authSlice";
import useTheme from "@hooks/useTheme";
const GoogleButton = () => {
  const [googleLogin] = useGoogleLoginMutation();
  const { theme } = useTheme();

  return (
    <GoogleLogin
      theme={theme === "dark" ? "filled_black" : "outline"}
      onSuccess={async (res) => {
        await googleLogin({
          credential: res.credential!,
        }).unwrap();
      }}
      onError={() => console.log("Google login failed")}
    />
  );
};

export default GoogleButton;
