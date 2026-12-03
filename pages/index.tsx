import Head from "next/head";
import ShaderGallery from "@/components/ShaderGallery/ShaderGallery";
import { Project, Projects } from "@/types/payload-types";
import { GetStaticProps, InferGetStaticPropsType } from "next";
import CustomMouse from "@/components/CustomMouse";
import { useRef } from "react";
import Selector from "@/components/Selector";

export const getStaticProps = (async () => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_API_URL}/api/projects?depth=2&limit=0`,
  );
  const result: Projects = await response.json();

  return {
    props: {
      data: result.docs,
    },
    revalidate: 60,
  };
}) satisfies GetStaticProps<{
  data: Project[];
}>;

export default function Home({
  data,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  const selectorBlackBoxRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <Head>
        <title>Easton Schirra</title>
      </Head>
      <CustomMouse />

      <div
        ref={selectorBlackBoxRef}
        className="pointer-events-none fixed inset-0 z-48 block h-full w-full bg-black"
      />

      <Selector blackBoxRef={selectorBlackBoxRef} />

      <div className="fixed inset-0 z-10 flex h-full w-full items-center justify-center bg-black">
        <ShaderGallery projects={data} />
      </div>
    </>
  );
}
