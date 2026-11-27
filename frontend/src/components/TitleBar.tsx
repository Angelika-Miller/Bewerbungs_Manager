import logo from '../assets/logo.png'

function TitleBar() {
  return (
    <header className="titlebar">
      <img src={logo} alt="" className="titlebar-logo" />
      <span className="titlebar-title">Bewerbungs-Manager</span>
    </header>
  )
}

export default TitleBar
