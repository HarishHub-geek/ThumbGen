import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: 'demo',
  api_key: '1234',
  api_secret: 'abcd'
});

const title = "LEARN HOW TO MAKE 100K";

const url = cloudinary.url("sample_image", {
  secure: true,
  transformation: [
    {
      overlay: {
        font_family: "Impact",
        font_size: 100,
        font_weight: "bold",
        text: title
      },
      color: "white",
      border: "4px_solid_black",
      gravity: "south",
      y: 80,
      width: 1000,
      crop: "fit"
    }
  ]
});

console.log("SDK URL:", url);
