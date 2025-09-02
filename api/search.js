import crypto from "crypto";

export default function handler(req, res) {
  const { keyword, limit = 10 } = req.query;

  const accessKey = process.env.ACCESS_KEY;
  const secretKey = process.env.SECRET_KEY;

  const method = "GET";
  const path = `/v2/providers/affiliate_open_api/apis/openapi/products/search?keyword=${encodeURIComponent(keyword)}&limit=${limit}`;
  const datetime = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const message = `${datetime}\n${method}\n${path}\n`;
  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("hex");

  const authorization = `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;

  fetch(`https://api-gateway.coupang.com${path}`, {
    method,
    headers: {
      Authorization: authorization,
      "Content-Type": "application/json",
    },
  })
    .then((r) => r.json())
    .then((data) => res.status(200).json(data))
    .catch((err) => res.status(500).json({ error: err.toString() }));
}
