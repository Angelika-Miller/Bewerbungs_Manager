interface IconProps {
  src: string
  size?: number
}

function Icon({ src, size = 20 }: IconProps) {
  return (
    <span
      className="icon"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        maskImage: `url(${JSON.stringify(src)})`,
      }}
    />
  )
}

export default Icon
