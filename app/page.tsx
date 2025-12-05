import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import JobsTable from "@/components/jobs-table";
import TablePlaceholder from "@/components/table-placeholder";
import ExpandingArrow from "@/components/expanding-arrow";
import { CreateJobButton } from "@/components/create-job-button";
import { SimulateErrorButton } from "@/components/simulate-error-button";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: { page?: string };
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center">
      <h1 className="pt-4 pb-8 bg-gradient-to-br from-black via-[#171717] to-[#4b4b4b] bg-clip-text text-center text-4xl font-medium tracking-tight text-transparent md:text-7xl">
        FGR Admin Dashboard
      </h1>
      <div className="mt-8 w-full max-w-4xl flex gap-4 justify-center px-4">
        <CreateJobButton />
        <SimulateErrorButton />
      </div>

      <div className="mt-8 w-full px-4">
        <Suspense fallback={<TablePlaceholder />}>
          <JobsTable page={searchParams.page} />
        </Suspense>
      </div>

      <p className="font-light text-gray-600 w-full max-w-lg text-center mt-6">
        FGR Admin{" "}
        <Link
          href="https://github.com/drizzle-team/drizzle-orm"
          className="font-medium underline underline-offset-4 hover:text-black transition-colors"
        >
          Drizzle
        </Link>{" "}
        as the ORM. <br /> Built with{" "}
        <Link
          href="https://nextjs.org/docs"
          className="font-medium underline underline-offset-4 hover:text-black transition-colors"
        >
          Next.js App Router
        </Link>
        .
      </p>

      <div className="flex justify-center space-x-5 pt-10 mt-10 border-t border-gray-300 w-full max-w-xl text-gray-600">
        <Link
          href="https://postgres-prisma.vercel.app/"
          className="font-medium underline underline-offset-4 hover:text-black transition-colors"
        >
          Prisma
        </Link>
        <Link
          href="https://postgres-starter.vercel.app/"
          className="font-medium underline underline-offset-4 hover:text-black transition-colors"
        >
          Starter
        </Link>
        <Link
          href="https://postgres-kysely.vercel.app/"
          className="font-medium underline underline-offset-4 hover:text-black transition-colors"
        >
          Kysely
        </Link>
      </div>

      <div className="sm:absolute sm:bottom-0 w-full px-20 py-10 flex justify-between">
        <Link href="https://vercel.com">
          <Image
            src="/vercel.svg"
            alt="Vercel Logo"
            width={100}
            height={24}
            priority
          />
        </Link>
        <Link
          href="https://github.com/vercel/examples/tree/main/storage/postgres-drizzle"
          className="flex items-center space-x-2"
        >
          <Image
            src="/github.svg"
            alt="GitHub Logo"
            width={24}
            height={24}
            priority
          />
          <p className="font-light">Source</p>
        </Link>
      </div>
    </main>
  );
}
