function Loader({ fullScreen = false, text = "Loading..." }) {
  if (fullScreen) {
    return (
      <div className="center-screen">
        <span className="spinner" />
        <p>{text}</p>
      </div>
    );
  }

  return (
    <div className="inline-loader">
      <span className="spinner" />
      <span>{text}</span>
    </div>
  );
}

export default Loader;
