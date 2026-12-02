/** @type {import('next').NextConfig} */

const nextConfig = {

    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },

    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: new URL(
                    process.env.NEXT_PUBLIC_SUPABASE_URL
                ).hostname,
                port: "",
                pathname: "/storage/v1/object/public/platillos/**",
                search: "",
            },
        ],
    },

};

export default nextConfig;