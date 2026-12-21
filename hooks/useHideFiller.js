import React from 'react';

const KEY = 'hide_filler';

// "Ocultar relleno": preferencia de este navegador, la usan la lista de episodios y el reproductor.
const useHideFiller = () => {
  const [hide, setHide] = React.useState(() => localStorage.getItem(KEY) === '1');

  const toggle = () => {
    localStorage.setItem(KEY, hide ? '0' : '1');
    setHide(!hide);
  };

  return [hide, toggle];
};

export default useHideFiller;
