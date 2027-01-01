import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Translate, {translate} from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import PursuitSim from '../components/PursuitSim';
import styles from './index.module.css';

const PATH_CODE = `bot.kodiPursuit
        .goTo(600, 0)         // pass through, keep the heading
        .goTo(600, 600, 90)   // stop here, facing 90 degrees
        .execute();           // returns at once`;

export default function Home(): ReactNode {
  const steps = [
    {to: '/installation', title: <Translate id="home.install">Install</Translate>, text: <Translate id="home.install.text">Two Gradle lines and six template files.</Translate>},
    {to: '/setting-up', title: <Translate id="home.setup">Describe your robot</Translate>, text: <Translate id="home.setup.text">Motor names and odometry, declared once in MyRobot.</Translate>},
    {to: '/tuning', title: <Translate id="home.tune">Tune</Translate>, text: <Translate id="home.tune.text">One OpMode with ten tests. Each one tells you what to change.</Translate>},
    {to: '/following-a-path', title: <Translate id="home.drive">Drive a path</Translate>, text: <Translate id="home.drive.text">Queue waypoints with goTo and run them from your OpMode.</Translate>},
  ];
  return (
    <Layout
      title={translate({id: 'home.meta.title', message: 'Pure-pursuit path following for FTC robots'})}
      description={translate({
        id: 'home.meta.description',
        message: 'Documentation for KodiPursuit, a Java pure-pursuit path follower for FTC robots with a mecanum drivetrain, by Kodikas Robotics. Install, tune and drive your first path.',
      })}>
      <header className={styles.hero}>
        <div className={styles.inner}>
          <div>
            <Heading as="h1">KodiPursuit</Heading>
            <p><Translate id="home.lead">A pure-pursuit path follower for FTC robots. Describe your hardware once, run one tuner OpMode, and drive.</Translate></p>
            <Link className={styles.start} to="/prerequisites"><Translate id="home.start">Get started</Translate></Link>
          </div>
          <img src={useBaseUrl('/img/kodikas-mark-lime.svg')} alt="" width="143" height="214" />
        </div>
        <svg className={styles.steps} viewBox="0 0 20 4" aria-hidden="true" shapeRendering="crispEdges">
          <path d="M0 0H20V4H18V3H15V2H11V1H6V0Z" />
        </svg>
      </header>
      <main className={styles.main}>
        <section className={styles.demo}>
          <div>
            <Heading as="h2"><Translate id="home.how">Straight lines, one point ahead</Translate></Heading>
            <p><Translate id="home.how.text">You give the follower a list of points. Every 10 ms it finds the closest spot on the line, aims a little further along it, and eases to a stop on an arctan curve.</Translate></p>
            <CodeBlock language="java">{PATH_CODE}</CodeBlock>
          </div>
          <PursuitSim />
        </section>
        <section>
          <Heading as="h2"><Translate id="home.steps">From a new project to a driving robot</Translate></Heading>
          <ol className={styles.route}>
            {steps.map((s) => (
              <li key={s.to}>
                <Link to={s.to}>{s.title}</Link>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </Layout>
  );
}
