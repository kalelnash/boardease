import HomeExtras from '../components/HomeExtras';

export default function About() {
  return (
    <>
      <section className="bg-navy-900 px-5 py-20 text-white lg:px-[60px]">
        <h1 className="rise text-4xl font-extrabold sm:text-5xl">About TupiStay</h1>
        <p className="rise mt-4 max-w-2xl text-slate-300" style={{ animationDelay: '.15s' }}>
          TupiStay helps students find boarding houses in Tupi near SEAIT. Compare price, open slots and location before you visit.
        </p>
      </section>
      <div className="pt-16"><HomeExtras /></div>
    </>
  );
}
