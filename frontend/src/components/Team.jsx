import React from "react";
import Link from "next/link";
import PageContainer from "./PageContainer";
import ProfileCard from "./ProfileCard";
import Reveal from "./Reveal";
import InteractivePixel from "./InteractivePixel";

const TEAM_MEMBERS = [
    {
        name: "B.Manoj Kumar",
        role: "AWS SBG LEAD",
        image: "/images/team/manoj.png?v=2",
        imagePosition: "50% 15%",
        imageScale: 1,
        imageOrigin: "50% 20%",
        github: "https://github.com/boggavarapu-manoz-kumar",
        linkedin: "https://www.linkedin.com/in/manojboggavarapu/",
        email: "manozkumarboggavarapu@gmail.com",
        portfolio: "manozz.site"
    },
    {
        name: "G.Venkata Eswar Kumar",
        role: "Technical Events & Programs Lead",
        image: "/images/team/eswar.jpeg",
        imagePosition: "50% 34%",
        imageScale: 1.5,
        imageOrigin: "50% 34%",
        github: "https://github.com/blazexr-in",
        linkedin: "https://www.linkedin.com/in/eswar-gadiparthi-35742838a/",
        email: "gadiparthieswar2@gmail.com",
        portfolio: "https://port-nine-rho-41.vercel.app/"
    },
    {
        name: "K.Balaji Sudarshan Reddy",
        role: "Software Development Lead",
        image: "/images/team/balaji.jpeg",
        imagePosition: "46% 24%",
        imageScale: 1.15,
        imageOrigin: "46% 26%",
        github: "https://github.com/balajisudarshan",
        linkedin: "https://www.linkedin.com/in/balaji-sudarshan-reddy-kondreddy-9449a3320/",
        email: "kondreddy2007@gmail.com",
        portfolio: "balajisudarshan.vercel.app"
    },
    {
        name: "P.Mohan Krishna",
        role: "Technical Lead",
        image: "/images/team/mohan.jpeg",
        imagePosition: "52% 26%",
        imageScale: 1.42,
        imageOrigin: "52% 28%",
        github: "https://github.com/mohankrishna76808928487",
        linkedin: "https://www.linkedin.com/in/mohan-krishna-pendyala-34aa082b2/",
        email: "mohankrishna7680892848@gmail.com",
        portfolio: ""
    },
    {
        name: "N.Praveen Kumar",
        role: "Community & Outreach Lead",
        image: "/images/team/praveen.png",
        imagePosition: "50% 14%",
        imageScale: 1,
        imageOrigin: "50% 18%",
        github: "https://github.com/nasinapraveenkumar",
        linkedin: "https://www.linkedin.com/in/praveen-kumar-nasina-5846812b6/",
        email: "nasinapraveenkumar@gmail.com",
        portfolio: "https://praveenkumar-ten.vercel.app/"
    },
];

const Team = () => {
    return (
        <section className="relative overflow-hidden">
            {/* Top-left corner pixel accent */}
            <div className="absolute left-0 top-0 z-20 grid grid-cols-3">
                <span className="h-7 w-7 bg-[#141414]" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-transparent" />
                <InteractivePixel initialColor="#FF7900" className="h-7 w-7" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
            </div>

            {/* Bottom-right corner pixel accent */}
            <div className="absolute bottom-0 right-0 z-20 grid grid-cols-3">
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-transparent" />
                <InteractivePixel initialColor="#FF7900" className="h-7 w-7" />
                <span className="h-7 w-7 bg-[#141414]" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-[#141414]" />
            </div>

            <PageContainer
                id="team"
                className="relative z-10 flex flex-col justify-center"
            >
                {/* Centered Heading */}
                <Reveal className="mx-auto flex max-w-2xl flex-col items-center text-center">
                    <div className="flex w-full items-center justify-center gap-4">
                        <span className="h-px flex-1 max-w-[110px] bg-[#262626]" />
                        <span className="font-mono text-xs tracking-[0.25em] text-[#ff7900]">
                            OUR TEAM
                        </span>
                        <span className="h-px flex-1 max-w-[110px] bg-[#262626]" />
                    </div>

                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Meet the 5 members
                    </h2>

                    <p className="mt-3 text-sm text-[#9a9a9a] sm:text-base">
                        Behind the group, building together with AWS.
                    </p>
                </Reveal>

                {/* 5-Member Grid */}
                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {TEAM_MEMBERS.map((member, idx) => (
                        <Reveal key={member.name} delay={idx * 70} className="h-full">
                            <ProfileCard {...member} />
                        </Reveal>
                    ))}
                </div>

                {/* Join Our Team Editorial CTA */}
                <Reveal
                    delay={120}
                    className="mt-12 flex flex-col items-start justify-between gap-5 rounded-lg border border-[#242424] bg-[#0c0c0c] p-6 sm:flex-row sm:items-center sm:p-7"
                >
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff7900]">
                            Student Builders · NBKRIST
                        </span>
                        <h3 className="mt-1.5 font-mono text-lg text-white sm:text-xl">
                            Want to become part of our team?
                        </h3>
                        <p className="mt-1 text-sm text-[#9a9a9a]">
                            Share your roll number, college email, branch, and skills to join the AWS SBG core team.
                        </p>
                    </div>

                    <Link
                        href="/join-team"
                        className="group inline-flex shrink-0 items-center gap-2 rounded border border-white bg-white px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white"
                    >
                        <span>Apply to Join Team</span>
                        <span
                            aria-hidden="true"
                            className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                        >
                            -&gt;
                        </span>
                    </Link>
                </Reveal>

                {/* Bottom AWS Divider */}
                <Reveal
                    delay={150}
                    className="mt-12 flex items-center justify-center gap-5"
                >
                    <span className="h-px flex-1 max-w-[140px] bg-[#262626]" />
                    <img
                        src="/images/aws logo.png"
                        alt="AWS"
                        className="h-8 w-auto object-contain"
                    />
                    <span className="h-px flex-1 max-w-[140px] bg-[#262626]" />
                </Reveal>
            </PageContainer>
        </section>
    );
};

export default Team;
