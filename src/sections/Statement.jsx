import { Fade, Title, Divider } from "../components/Reveal";

export default function Statement() {
  return (
    <section data-field="cradle" data-field-y="0.2" data-field-scale="1.05" className="relative">
      <div className="shell flex min-h-[100svh] flex-col items-center pt-28 text-center md:pt-36">
        <Title top="Data &" bottom="judgement" align="center" />
        <Fade delay={0.2} className="mt-8 max-w-[44rem]">
          <p className="font-display text-[clamp(1.1rem,1.7vw,1.45rem)] leading-[1.75] text-white/90">
            Every model I ship sits inside a system that decides what it may see, checks what it produces and records
            what it did. The model is the interesting part. The system around it is what makes it safe to use.
          </p>
        </Fade>
        <Divider className="mt-10" />
      </div>
    </section>
  );
}
