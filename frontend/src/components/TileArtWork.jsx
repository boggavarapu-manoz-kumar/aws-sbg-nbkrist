
const tiles = [
    { x: "32%", y: "2%", color: "#F04491", shape: "bow" },
    { x: "72%", y: "4%", color: "#FF7900", shape: "half" },
    { x: "16%", y: "28%", color: "#B64DFF", shape: "curve" },
    { x: "52%", y: "28%", color: "#168BFF", shape: "dots" },
    { x: "72%", y: "28%", color: "#69E83F", shape: "arc" },
    { x: "72%", y: "53%", color: "#FF7900", shape: "curve" },
    { x: "52%", y: "75%", color: "#F04491", shape: "blob" },
];

function Shape({ type }) {
    if (type === "dots") {
        return (
            <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 5 }, (_, i) => (
                    <i
                        key={i}
                        className={`h-3 w-3 rounded-full bg-[#080808] ${i === 1 || i === 3 ? "translate-y-1.5" : ""
                            }`}
                    />
                ))}
            </div>
        );
    }

    if (type === "bow") {
        return (
            <div className="flex h-[42%] w-[76%] gap-[3px]">
                <i className="flex-1 rounded-l-full bg-[#080808]" />
                <i className="flex-1 rounded-r-full bg-[#080808]" />
            </div>
        );
    }

    if (type === "half") {
        return (
            <div className="h-[58%] w-[48%] translate-x-[45%] rounded-l-full bg-[#080808]" />
        );
    }

    if (type === "curve") {
        return (
            <div className="-rotate-45 h-[52%] w-[52%] rounded-full border-[8px] border-b-transparent border-r-transparent border-[#080808]" />
        );
    }

    if (type === "arc") {
        return (
            <div className="-rotate-[35deg] h-[55%] w-[55%] rounded-full border-[8px] border-b-[#080808] border-l-[#080808] border-r-transparent border-t-transparent" />
        );
    }

    return (
        <div className="relative h-[25%] w-[60%] rotate-45 rounded-full bg-[#080808]">
            <i className="absolute -right-[15%] -top-full aspect-square w-[65%] rounded-full bg-[#080808]" />
        </div>
    );
}

export default function TileArtwork() {
    return (
        <div className="relative mx-auto aspect-[1.35] w-full max-w-[560px] overflow-hidden bg-[#080808]">
            <div className="absolute inset-x-[6%] inset-y-[10%] opacity-40">
                <i className="absolute left-0 top-0 aspect-square w-[22%] border border-[#202020]" />
                <i className="absolute left-0 top-[35%] aspect-square w-[22%] border border-[#202020]" />
                <i className="absolute left-[20%] top-[55%] aspect-square w-[22%] border border-[#202020]" />
            </div>

            {tiles.map((tile, i) => (
                <div
                    key={i}
                    className="absolute grid aspect-square w-[18%] place-items-center overflow-hidden"
                    style={{
                        left: tile.x,
                        top: tile.y,
                        backgroundColor: tile.color,
                    }}
                >
                    <Shape type={tile.shape} />
                </div>
            ))}
        </div>
    );
}
