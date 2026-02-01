export const uploadToCloudinary = async (file) => {
  // .env se values le rahe hain
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  // Form data bana rahe hain upload ke liye
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });
    
    const data = await res.json();
    return data.secure_url; // Yeh URL hum database mein save karenge
  } catch (error) {
    console.error("Upload failed:", error);
    return null;
  }
};