export function createUploadsController(cloudinaryService) {
  function status(_req, res) {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      ok: true,
      data: cloudinaryService.getStatus(),
    });
  }

  function signUpload(_req, res, next) {
    try {
      const payload = cloudinaryService.createUploadSignature();
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({
        ok: true,
        data: payload,
      });
    } catch (err) {
      next(err);
    }
  }

  return Object.freeze({ status, signUpload });
}
