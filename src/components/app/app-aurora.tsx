function AppAurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="bg-highlighted/35 motion-safe:animate-aurora absolute -top-32 left-[5%] size-72 rounded-full blur-3xl md:size-[28rem] lg:size-[36rem]" />
      <div className="motion-safe:animate-aurora absolute top-0 right-[5%] size-72 rounded-full bg-(--apple-purple)/25 blur-3xl [animation-delay:-6s] md:size-[28rem] lg:size-[36rem]" />
      <div className="motion-safe:animate-aurora absolute -bottom-40 left-1/3 size-80 rounded-full bg-(--apple-cyan)/25 blur-3xl [animation-delay:-12s] md:size-[32rem]" />
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-foreground)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] bg-size-[20px_20px] opacity-10" />
    </div>
  )
}

export { AppAurora }
