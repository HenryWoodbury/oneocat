import { type PropsWithChildren, useState, useEffect } from 'react';

type Delayer = {
  timer: number;
}

const Delayer = ({ timer = 0, children }: PropsWithChildren<Delayer>) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), timer);
    return () => clearTimeout(id);
  }, [timer]);

  return (
    <>
    { mounted ? (<>{children}</>) : null }
    </>
  );
}

export { Delayer }