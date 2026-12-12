import crypto from "crypto";
import{ User} from "../models/users.model.js"


const slugify =(text = "")=>
    text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");


    export const generateUsername = async (name, email) => {
        let base = slugify(name) || slugify(email.split("@")[0]) || "user";
        base = base.slice(0, 20).replace(/\.+$/, "");
        if (base.length < 3) base += "user";
        if (!(await User.exists({ username: base }))) return base;

  // then add random digits until a free one is found
  for (let i = 0; i < 10; i++) {
    const candidate = `${base}${crypto.randomInt(1000, 10000)}`;
    if (!(await User.exists({ username: candidate }))) return candidate;
  }

  // very unlikely last resort
  return `${base}${crypto.randomBytes(3).toString("hex")}`;
};

// random temporary password, 12 characters, safe to email
export const generateTempPassword = () =>
  crypto.randomBytes(9).toString("base64url");