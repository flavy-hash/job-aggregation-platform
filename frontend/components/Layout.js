import Head from 'next/head';

const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Head>
        <title>Job Aggregation Platform</title>
        <meta name="description" content="Find your next job opportunity" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>{children}</main>
    </div>
  );
};

export default Layout;
