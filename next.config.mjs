export default {
  async redirects() {
    return [
      { source: "/demo/template-1", destination: "/", permanent: false },
      {
        source: "/demo/template-2-guj",
        destination: "/template-2-guj",
        permanent: false,
      },
    ];
  },
  devIndicators: false,
  allowedDevOrigins: ["chuck-unluckily-promoter.ngrok-free.dev"],
};
