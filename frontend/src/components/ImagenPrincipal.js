
import Image from "next/image";

export default function ImagenPrincipal() {
  return (
    <section
      aria-label="Presentación del restaurante"
      className="relative aspect-[4/3] max-h-[520px] w-full overflow-hidden rounded-xl sm:aspect-video"
    >
      <Image
        src="/imagenes/ImgPrincipal2.jpg"
        alt="Interior de nuestro restaurante"
        fill
        preload
        unoptimized
        className="object-cover object-center"
      />
    </section>
  );
}
