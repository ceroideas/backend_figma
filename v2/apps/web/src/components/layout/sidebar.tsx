"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc-client";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { spring } from "@/lib/motion";
import {
  Hammer,
  Search,
  Play,
  Lightbulb,
  Menu,
  X,
  LogOut,
  Settings,
  ShieldCheck,
  ChevronRight,
  Plus,
  LayoutGrid,
  GraduationCap,
} from "lucide-react";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";

// ─── Data ────────────────────────────────────────────────────────────────────

interface SidebarProps {
  isAdmin?: boolean;
  userName: string;
  userEmail: string;
  avatarUrl?: string | null;
}

const navItems = [
  {
    route: "build",
    label: "Build",
    description: "Design your model tree",
    icon: Hammer,
  },
  {
    route: "inspect",
    label: "Inspect",
    description: "Analyze variable interactions",
    icon: Search,
  },
  {
    route: "simulate",
    label: "Simulate",
    description: "Run Monte Carlo simulations",
    icon: Play,
  },
  {
    route: "strategy",
    label: "Strategize",
    description: "Define strategic scenarios",
    icon: Lightbulb,
  },
];

const STORAGE_KEY = "ztris-current-project";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

// ─── Hook: click-outside ─────────────────────────────────────────────────────

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void
) {
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [ref, handler]);
}

// ─── SidePopover ─────────────────────────────────────────────────────────────

function SidePopover({
  open,
  children,
  anchor = "top",
}: {
  open: boolean;
  children: React.ReactNode;
  anchor?: "top" | "bottom";
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: -10, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -8, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 26, mass: 0.8 }}
          className={cn(
            "absolute left-[calc(100%+10px)] z-[100] min-w-[260px]",
            "rounded-2xl bg-white/95 backdrop-blur-xl",
            "border border-neutral-200/60",
            "shadow-xl shadow-black/8",
            anchor === "bottom" ? "bottom-0" : "top-0"
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Component 1: LogoMark ──────────────────────────────────────────────────

/** Inline SVG wordmark — zero network requests, renders instantly */
function ZtrisWordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 2572 872"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M0 0 C69.587-0.06 69.587-0.06 91.12-0.077 C92.272-0.078 92.272-0.078 93.448-0.079 C119.303-0.099 145.158-0.114 171.014-0.127 C171.858-0.127 172.701-0.128 173.571-0.128 C191.912-0.137 210.253-0.146 228.594-0.153 C237.589-0.157 246.584-0.161 255.579-0.165 C256.474-0.165 257.369-0.166 258.291-0.166 C287.294-0.179 316.297-0.201 345.301-0.229 C375.109-0.257 404.918-0.276 434.727-0.282 C438.939-0.283 443.151-0.284 447.363-0.285 C448.606-0.285 448.606-0.285 449.874-0.285 C463.209-0.289 476.544-0.303 489.879-0.32 C503.29-0.338 516.701-0.345 530.113-0.341 C538.077-0.338 546.042-0.344 554.006-0.362 C559.96-0.375 565.913-0.372 571.867-0.363 C574.271-0.361 576.675-0.365 579.079-0.375 C606.457-0.476 629.985 5.194 650.479 24.488 C665.661 39.582 674.968 61.013 675.242 82.35 C675.299 103.906 669.803 120.499 659.374 139.191 C653.088 150.504 647.258 162.049 641.382 173.578 C636.028 184.079 630.587 194.53 625.08 204.952 C622.703 209.459 620.353 213.98 618 218.5 C613.947 226.278 609.877 234.046 605.785 241.803 C603.554 246.035 601.336 250.273 599.133 254.52 C594.35 263.735 589.522 272.913 584.5 282 C577.855 294.052 571.629 306.319 565.381 318.58 C560.027 329.081 554.586 339.531 549.08 349.952 C546.703 354.459 544.353 358.98 542 363.5 C537.947 371.278 533.877 379.046 529.785 386.803 C527.554 391.035 525.336 395.273 523.133 399.52 C518.179 409.065 513.171 418.57 508 428 C501.859 439.258 495.932 450.631 490 462 C544.78 462 599.56 462 656 462 C656 506.88 656 551.76 656 598 C586.995 598.04 586.995 598.04 565.642 598.051 C564.88 598.052 564.119 598.052 563.334 598.052 C537.695 598.066 512.056 598.076 486.416 598.085 C485.58 598.085 484.743 598.085 483.88 598.086 C465.692 598.092 447.504 598.097 429.316 598.102 C420.397 598.105 411.477 598.107 402.558 598.11 C401.226 598.11 401.226 598.11 399.868 598.111 C371.107 598.119 342.346 598.134 313.586 598.153 C284.026 598.171 254.466 598.184 224.907 598.188 C220.73 598.188 216.553 598.189 212.377 598.19 C211.144 598.19 211.144 598.19 209.886 598.19 C196.662 598.193 183.439 598.202 170.216 598.214 C156.917 598.225 143.617 598.23 130.318 598.227 C122.42 598.225 114.523 598.23 106.625 598.242 C100.721 598.25 94.817 598.248 88.913 598.242 C86.529 598.241 84.145 598.243 81.761 598.25 C51.027 598.326 26.308 593.144 3.25 571.688 C-13.095 554.331 -20.708 532.206 -20.403 508.62 C-19.697 486.999 -10.477 469.491 -0.502 450.814 C1.684 446.719 3.841 442.609 6 438.5 C6.812 436.958 7.625 435.417 8.438 433.875 C11.306 428.424 14.153 422.962 17 417.5 C30.223 392.143 30.223 392.143 36.324 380.824 C43.453 367.594 50.457 354.311 57.313 340.938 C57.894 339.803 57.894 339.803 58.487 338.646 C59.256 337.146 60.025 335.645 60.794 334.145 C61.164 333.424 61.533 332.704 61.914 331.961 C62.276 331.254 62.638 330.548 63.011 329.82 C68.332 319.445 73.769 309.135 79.301 298.871 C86.436 285.625 93.449 272.327 100.313 258.938 C100.894 257.803 100.894 257.803 101.487 256.646 C102.256 255.146 103.025 253.645 103.794 252.145 C104.349 251.064 104.349 251.064 104.914 249.961 C105.276 249.254 105.638 248.548 106.011 247.82 C111.332 237.445 116.769 227.135 122.301 216.871 C130.63 201.408 138.746 185.848 146.757 170.218 C147.123 169.503 147.49 168.788 147.867 168.051 C148.407 166.998 148.407 166.998 148.957 165.924 C151.922 160.143 154.914 154.376 157.938 148.625 C158.32 147.895 158.703 147.166 159.097 146.414 C160.969 142.868 162.934 139.443 165 136 C83.325 135.505 83.325 135.505 0 135 C0 90.45 0 45.9 0 0 Z M334 135 C327.044 147.752 320.13 160.45 313.546 173.386 C311.513 177.382 309.469 181.372 307.426 185.363 C307.033 186.131 306.641 186.899 306.236 187.69 C302.286 195.409 298.249 203.08 294.191 210.743 C291.82 215.237 289.474 219.744 287.125 224.25 C286.372 225.694 286.372 225.694 285.604 227.167 C284.069 230.111 282.535 233.055 281 236 C274.95 247.61 268.894 259.217 262.789 270.798 C259.509 277.023 256.252 283.26 253 289.5 C248.948 297.275 244.878 305.041 240.789 312.797 C237.509 319.022 234.252 325.26 231 331.5 C226.948 339.275 222.878 347.041 218.789 354.797 C215.509 361.022 212.252 367.26 209 373.5 C205.348 380.508 201.685 387.51 198 394.5 C193.339 403.342 188.713 412.202 184.094 421.066 C181.993 425.097 179.889 429.125 177.781 433.152 C177.253 434.163 176.724 435.174 176.179 436.216 C175.182 438.123 174.183 440.03 173.184 441.937 C169.708 448.588 166.358 455.284 163 462 C215.47 462 267.94 462 322 462 C328.6 449.13 335.2 436.26 342 423 C345.3 416.73 348.6 410.46 352 404 C354.003 400.168 356.004 396.335 358 392.5 C362.052 384.725 366.122 376.959 370.211 369.203 C373.491 362.978 376.748 356.74 380 350.5 C384.052 342.725 388.122 334.959 392.211 327.203 C395.491 320.978 398.748 314.74 402 308.5 C406.052 300.725 410.122 292.959 414.211 285.203 C417.491 278.978 420.748 272.74 424 266.5 C427.652 259.492 431.315 252.49 435 245.5 C440.701 234.685 446.35 223.842 452 213 C458.047 201.396 464.098 189.794 470.203 178.22 C472.505 173.85 474.797 169.475 477.078 165.094 C477.869 163.575 477.869 163.575 478.676 162.025 C479.69 160.077 480.703 158.127 481.715 156.178 C484.684 150.471 487.738 144.823 490.89 139.215 C492.149 137.115 492.149 137.115 492 135 C439.86 135 387.72 135 334 135 Z " fill="#51BFC4" transform="translate(20,261)"/>
      <path d="M0 0 C4.897-0.091 9.785-0.056 14.682 0.05 C16.002 0.077 16.002 0.077 17.348 0.104 C66.506 1.247 118.015 8.287 161.811 32.037 C163.748 33.086 165.699 34.107 167.651 35.128 C180.805 42.141 192.63 50.893 203.534 61.054 C205.493 62.874 207.505 64.587 209.557 66.3 C241.104 93.983 262.734 136.444 271.682 177.05 C271.682 178.37 271.682 179.69 271.682 181.05 C223.502 181.05 175.322 181.05 125.682 181.05 C122.712 175.44 119.742 169.83 116.682 164.05 C96.174 136.217 67.287 126.002 34.223 120.652 C-3.175 115.016 -55.902 115.05 -88.318 137.05 C-99.076 145.472 -107.177 155.215 -109.318 169.05 C-110.178 182.053 -109.008 192.708 -100.279 203.058 C-90.335 213.16 -75.048 217.473 -61.755 221.238 C-61.112 221.422 -60.468 221.607 -59.805 221.796 C-31.16 229.98 -2.032 236.455 26.995 243.113 C60.511 250.803 93.828 258.857 126.682 269.05 C128.367 269.572 128.367 269.572 130.085 270.104 C171.707 283.131 216.457 301.65 247.682 333.05 C248.929 334.297 248.929 334.297 250.202 335.57 C275.292 362.028 281.632 400.406 280.775 435.508 C279.05 482.542 263.214 525.494 228.557 558.113 C215.37 570.128 200.314 579.575 184.682 588.05 C183.698 588.589 183.698 588.589 182.694 589.138 C146.297 608.844 105.516 618.408 64.682 623.05 C63.676 623.169 62.67 623.287 61.633 623.41 C29.937 626.986 -3.648 626.727 -35.318 623.05 C-36.43 622.921 -37.542 622.792 -38.687 622.66 C-95.338 615.812 -152.14 597.969 -197.318 562.05 C-198.225 561.335 -199.133 560.619 -200.068 559.882 C-207.102 554.237 -213.758 548.232 -220.318 542.05 C-221.05 541.361 -221.782 540.671 -222.537 539.96 C-252.385 510.999 -275.438 467.211 -281.318 426.05 C-233.138 426.05 -184.958 426.05 -135.318 426.05 C-133.668 430.01 -132.018 433.97 -130.318 438.05 C-129.064 440.654 -127.812 443.2 -126.443 445.738 C-126.101 446.372 -125.76 447.007 -125.407 447.66 C-122.524 452.893 -119.239 457.535 -115.318 462.05 C-114.32 463.263 -114.32 463.263 -113.302 464.5 C-89.315 492.671 -48.394 503.512 -12.896 506.714 C27.502 509.875 83.045 512.652 116.12 484.738 C125.632 475.658 130.498 464.048 130.932 450.988 C130.787 440.322 128.396 431.384 121.682 423.05 C120.911 422.02 120.911 422.02 120.124 420.968 C98.279 393.571 43.71 388.493 11.12 381.8 C-22.682 374.851 -56.367 366.314 -89.318 356.05 C-90.03 355.83 -90.741 355.609 -91.474 355.382 C-212.949 317.729 -212.949 317.729 -241.283 264.214 C-261.046 224.983 -258.995 174.222 -246.026 133.327 C-239.103 112.858 -228.135 94.048 -213.38 78.269 C-211.543 76.293 -209.84 74.261 -208.13 72.175 C-164.601 22.57 -90.027 5.772 -27.318 1.05 C-18.217 0.471 -9.116 0.198 0 0 Z " fill="#51BFC4" transform="translate(2211.318,246.95)"/>
      <path d="M0 0 C47.52 0 95.04 0 144 0 C144 45.87 144 91.74 144 139 C218.91 139 293.82 139 371 139 C371 183.22 371 227.44 371 273 C296.09 273 221.18 273 144 273 C144.091 316.437 144.091 316.437 144.209 359.873 C144.227 365.744 144.245 371.615 144.262 377.486 C144.266 378.59 144.266 378.59 144.269 379.716 C144.304 391.557 144.329 403.399 144.35 415.24 C144.372 427.414 144.405 439.587 144.449 451.761 C144.473 458.59 144.492 465.419 144.498 472.248 C144.504 478.689 144.524 485.129 144.554 491.57 C144.563 493.921 144.567 496.272 144.565 498.623 C144.547 532.529 150.352 565.933 175 591 C176.031 592.05 176.031 592.05 177.082 593.121 C197.856 612.893 227.472 617.53 255.02 617.215 C290.386 616.288 325.843 605.344 359.151 594.15 C360.998 593.534 360.998 593.534 362.883 592.906 C364.513 592.354 364.513 592.354 366.176 591.791 C369 591 369 591 373 591 C376.004 605.403 379.003 619.806 381.996 634.211 C383.387 640.899 384.778 647.587 386.173 654.274 C387.519 660.725 388.861 667.176 390.2 673.628 C390.712 676.093 391.226 678.557 391.74 681.02 C392.46 684.465 393.175 687.911 393.889 691.356 C394.104 692.38 394.319 693.404 394.54 694.458 C394.734 695.398 394.927 696.337 395.127 697.305 C395.381 698.527 395.381 698.527 395.641 699.774 C396 702 396 702 396 706 C356.297 729.926 309.592 741.783 264 748 C263.046 748.133 262.091 748.266 261.108 748.402 C198.249 756.744 132.086 744.666 81.063 705.875 C76.269 702.105 71.689 698.154 67.207 694.02 C65.285 692.261 63.324 690.592 61.313 688.938 C20.052 653.79 5.055 591.929 0.936 540.51 C-0.647 519.199 -0.269 497.805 -0.232 476.45 C-0.223 470.04 -0.226 463.63 -0.228 457.22 C-0.229 446.146 -0.223 435.071 -0.211 423.997 C-0.2 412.398 -0.192 400.799 -0.19 389.2 C-0.19 388.476 -0.189 387.751 -0.189 387.005 C-0.189 383.324 -0.188 379.644 -0.187 375.964 C-0.183 349.979 -0.17 323.995 -0.151 298.011 C-0.132 272.787 -0.118 247.563 -0.11 222.339 C-0.11 221.56 -0.109 220.78 -0.109 219.978 C-0.106 212.152 -0.104 204.326 -0.101 196.5 C-0.096 180.561 -0.091 164.623 -0.085 148.684 C-0.084 147.951 -0.084 147.219 -0.084 146.464 C-0.075 124.034 -0.065 101.604 -0.051 79.174 C-0.051 77.919 -0.05 76.663 -0.049 75.37 C-0.034 50.247 -0.017 25.123 0 0 Z " fill="#51BFC4" transform="translate(784,122)"/>
      <path d="M0 0 C0.94-0.007 1.881-0.014 2.849-0.021 C5.867-0.038 8.885-0.044 11.902-0.047 C12.928-0.049 13.954-0.05 15.011-0.052 C51.064-0.055 51.064-0.055 66.84 5.203 C66.84 49.753 66.84 94.303 66.84 140.203 C60.57 139.873 54.3 139.543 47.84 139.203 C-10.62 137.791 -69.759 149.96 -113.367 191.391 C-137.235 215.426 -149.405 246.376 -155.91 279.141 C-156.109 280.127 -156.308 281.113 -156.512 282.129 C-160.11 301.322 -160.468 320.604 -160.477 340.073 C-160.481 343.605 -160.496 347.136 -160.509 350.668 C-160.532 356.76 -160.547 362.853 -160.557 368.945 C-160.572 377.753 -160.597 386.562 -160.625 395.37 C-160.67 409.667 -160.707 423.964 -160.738 438.261 C-160.769 452.135 -160.803 466.009 -160.843 479.883 C-160.845 480.749 -160.848 481.615 -160.85 482.508 C-160.87 489.286 -160.889 496.064 -160.909 502.842 C-161.006 535.962 -161.081 569.083 -161.16 602.203 C-208.68 602.203 -256.2 602.203 -305.16 602.203 C-305.16 404.863 -305.16 207.523 -305.16 4.203 C-257.64 4.203 -210.12 4.203 -161.16 4.203 C-160.83 28.623 -160.5 53.043 -160.16 78.203 C-155.705 72.758 -155.705 72.758 -151.16 67.203 C-113.944 24.002 -56.729 0.284 0 0 Z " fill="#51BFC4" transform="translate(1571.16,256.797)"/>
      <path d="M0 0 C47.19 0 94.38 0 143 0 C143 197.34 143 394.68 143 598 C95.81 598 48.62 598 0 598 C0 400.66 0 203.32 0 0 Z " fill="#51BFC4" transform="translate(1715,261)"/>
      <path d="M0 0 C19.325 14.518 32.14 32.434 35.625 56.625 C36.365 70.545 37.031 85.248 32.625 98.625 C32.273 99.723 31.921 100.822 31.559 101.953 C27.305 114.027 20.555 123.548 11.625 132.625 C10.864 133.398 10.104 134.172 9.32 134.969 C2.775 141.235 -4.366 145.527 -12.375 149.625 C-13.172 150.036 -13.968 150.447 -14.789 150.871 C-37.135 161.018 -67.421 160.969 -90.272 152.625 C-103.378 147.496 -113.414 140.339 -123.375 130.625 C-124.044 130.029 -124.713 129.434 -125.402 128.82 C-138.942 116.478 -145.341 96.987 -146.543 79.121 C-147.565 56.169 -143.24 35.659 -128.375 17.625 C-127.772 16.859 -127.168 16.094 -126.547 15.305 C-97.287-19.979 -37.245-24.926 0 0 Z " fill="#51BFC4" transform="translate(1842.375,14.375)"/>
      <path d="M0 0 C7 0 7 0 9.406 1.906 C10.097 2.762 10.788 3.618 11.5 4.5 C12.252 5.405 13.003 6.31 13.777 7.242 C14.511 8.152 15.244 9.062 16 10 C17.347 11.548 18.701 13.09 20.063 14.625 C21.042 15.749 22.022 16.874 23 18 C24.543 16.314 26.084 14.626 27.625 12.938 C28.084 12.439 28.542 11.94 29.015 11.427 C31.562 8.642 33.95 5.801 36.25 2.813 C37.158 1.884 38.065 0.956 39 0 C40.98 0 42.96 0 45 0 C45 12.87 45 25.74 45 39 C42.69 39 40.38 39 38 39 C37.67 30.09 37.34 21.18 37 12 C35.041 14.269 33.081 16.538 31.063 18.875 C30.445 19.588 29.828 20.3 29.192 21.035 C28.707 21.598 28.222 22.162 27.723 22.742 C27.225 23.318 26.728 23.894 26.215 24.488 C24.911 26.001 24.911 26.001 24 28 C19.989 26.456 18.054 23.896 15.438 20.563 C13.043 17.531 10.736 14.736 8 12 C7.67 20.91 7.34 29.82 7 39 C4.69 39 2.38 39 0 39 C0 26.13 0 13.26 0 0 Z " fill="#51BFC4" transform="translate(2527,242)"/>
      <path d="M0 0 C12.87 0 25.74 0 39 0 C39 2.31 39 4.62 39 7 C33.72 7 28.44 7 23 7 C23 17.56 23 28.12 23 39 C20.69 39 18.38 39 16 39 C16 28.44 16 17.88 16 7 C10.72 7 5.44 7 0 7 C0 4.69 0 2.38 0 0 Z " fill="#51BFC4" transform="translate(2483,242)"/>
    </svg>
  );
}

function LogoMark() {
  const [hovered, setHovered] = useState(false);
  const rotate = useMotionValue(0);
  const springRotate = useSpring(rotate, { stiffness: 400, damping: 12 });
  const scale = useMotionValue(1);
  const springScale = useSpring(scale, { stiffness: 500, damping: 15 });

  const handleMouseEnter = () => {
    setHovered(true);
    scale.set(1.15);
    rotate.set(-8);
    setTimeout(() => rotate.set(6), 120);
    setTimeout(() => {
      rotate.set(-3);
      scale.set(1.05);
    }, 220);
    setTimeout(() => {
      rotate.set(0);
      scale.set(1);
    }, 340);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotate.set(0);
    scale.set(1);
  };

  return (
    <div
      className="relative flex items-center justify-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href="/projects"
        className={cn(
          "relative flex items-center justify-center w-11 h-11 rounded-2xl",
          "bg-gradient-to-br from-teal-500 to-teal-600",
          "transition-shadow duration-300",
          hovered
            ? "shadow-lg shadow-teal-500/40"
            : "shadow-md shadow-teal-500/20"
        )}
      >
        <motion.div
          style={{ rotate: springRotate, scale: springScale }}
          className="flex items-center justify-center"
        >
          <Image
            src="/favicon.png"
            alt="Ztris"
            width={26}
            height={26}
            className="brightness-0 invert"
            style={{ width: 26, height: 26 }}
            priority
          />
        </motion.div>
      </Link>

      {/* Wordmark tooltip — always mounted, animated via framer-motion */}
      <motion.div
        initial={false}
        animate={{
          opacity: hovered ? 1 : 0,
          x: hovered ? 0 : -10,
          scale: hovered ? 1 : 0.92,
        }}
        transition={
          hovered
            ? { type: "spring", stiffness: 400, damping: 24, mass: 0.8 }
            : { duration: 0.15, ease: "easeIn" }
        }
        className={cn(
          "absolute left-[calc(100%+8px)] z-50",
          "flex items-center px-5 py-3 rounded-xl",
          "bg-white/90 backdrop-blur-xl",
          "border border-neutral-200/60",
          "shadow-lg shadow-black/5",
          !hovered && "pointer-events-none"
        )}
      >
        <ZtrisWordmark className="h-8 w-auto" />
      </motion.div>
    </div>
  );
}

// ─── Component 2: ProjectSelector ───────────────────────────────────────────

function ProjectSelector({
  currentProjectId,
  onSelectProject,
}: {
  currentProjectId: string | null;
  onSelectProject: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useClickOutside(ref, () => setOpen(false));

  const { data: projects } = trpc.project.list.useQuery();
  const currentProject = useMemo(
    () => projects?.find((p) => p.slug === currentProjectId),
    [projects, currentProjectId]
  );

  const filtered = useMemo(() => {
    if (!projects) return [];
    if (!search.trim()) return projects;
    const q = search.toLowerCase();
    return projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, search]);

  const handleSelect = (slug: string) => {
    localStorage.setItem(STORAGE_KEY, slug);
    onSelectProject(slug);
    setOpen(false);
    setSearch("");
    router.push(`/project/${slug}/build`);
  };

  const thumbUrl = currentProject?.thumb;
  const projectName = currentProject?.name;

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div
        title={projectName ?? "Select a project"}
        onClick={() => router.push("/projects")}
        className={cn(
          "relative flex items-center justify-center w-10 h-10 rounded-[14px] cursor-pointer",
          "transition-all duration-200",
          "hover:shadow-md hover:scale-105",
          open && "shadow-md scale-105",
          !currentProject &&
            "border-2 border-dashed border-neutral-300 hover:border-neutral-400"
        )}
      >
        {currentProject ? (
          thumbUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt={projectName ?? ""}
              className="rounded-[14px] object-cover w-10 h-10"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-[14px] flex items-center justify-center text-white font-bold text-sm"
              style={{
                background: currentProject.lineColor
                  ? `linear-gradient(135deg, rgb(${currentProject.lineColor}), rgb(${currentProject.lineColor}, 0.7))`
                  : "linear-gradient(135deg, #14b8a6, #0d9488)",
              }}
            >
              {projectName?.[0]?.toUpperCase() ?? "?"}
            </div>
          )
        ) : (
          <Plus className="h-4 w-4 text-neutral-400" />
        )}
      </div>

      <SidePopover open={open} anchor="top">
        <div className="p-3 pb-0">
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl bg-neutral-50 border border-neutral-200/60 outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400 transition-all placeholder:text-neutral-400"
            autoFocus
          />
        </div>

        <div className="p-2 max-h-[60vh] overflow-auto">
          <div className="px-2.5 py-2 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
            Your Projects
          </div>
          {filtered.length === 0 && (
            <div className="px-3 py-6 text-center text-sm text-neutral-400">
              No projects found
            </div>
          )}
          {filtered.map((project) => {
            const isActive = project.slug === currentProjectId;
            const sceneryNames = (project.sceneryNames as string[]) ?? [];
            return (
              <button
                key={project.id}
                onClick={() => handleSelect(project.slug)}
                className={cn(
                  "flex items-center gap-3 w-full px-2.5 py-2.5 rounded-xl text-sm transition-all duration-150",
                  isActive
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-600 hover:bg-neutral-50"
                )}
              >
                {/* Thumbnail */}
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold overflow-hidden",
                    isActive ? "ring-2 ring-white/30" : ""
                  )}
                >
                  {project.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.thumb}
                      alt={project.name}
                      className="w-8 h-8 object-cover rounded-lg"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white"
                      style={{
                        background: project.lineColor
                          ? `rgb(${project.lineColor})`
                          : "#14b8a6",
                      }}
                    >
                      {project.name[0]?.toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1 text-left">
                  <div
                    className={cn(
                      "font-medium truncate",
                      isActive ? "text-white" : "text-neutral-800"
                    )}
                  >
                    {project.name}
                  </div>
                  <div
                    className={cn(
                      "text-[11px] truncate",
                      isActive ? "text-white/60" : "text-neutral-400"
                    )}
                  >
                    {project.yearFrom}–{project.yearTo}
                    {sceneryNames.length > 0 &&
                      ` · ${sceneryNames.length} scenario${sceneryNames.length !== 1 ? "s" : ""}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="p-2 pt-0 border-t border-neutral-100 flex flex-col gap-0.5 mt-1">
          <button
            onClick={() => {
              setOpen(false);
              router.push("/projects");
            }}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-neutral-500 hover:bg-neutral-50 transition-colors"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            All Projects
          </button>
          <button
            onClick={() => {
              setOpen(false);
              setShowCreate(true);
            }}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-teal-600 hover:bg-teal-50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </button>
        </div>
      </SidePopover>

      {showCreate && (
        <CreateProjectDialog
          open={showCreate}
          onOpenChange={setShowCreate}
        />
      )}
    </div>
  );
}

// ─── Component 3: NavIconWithTooltip ────────────────────────────────────────

function NavIconWithTooltip({
  href,
  icon: Icon,
  label,
  description,
  isActive,
  disabled,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  isActive: boolean;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative flex items-center justify-center"
      onMouseEnter={() => !disabled && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={disabled ? "#" : href}
        onClick={disabled ? (e: React.MouseEvent) => e.preventDefault() : undefined}
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-[14px] transition-all duration-200",
          isActive
            ? "bg-neutral-800 text-white shadow-sm shadow-neutral-800/20"
            : disabled
              ? "text-neutral-200 cursor-not-allowed"
              : "text-neutral-400 hover:text-neutral-600 hover:scale-[1.02]"
        )}
      >
        <Icon className="h-[18px] w-[18px]" />
      </Link>

      {/* Hover tooltip */}
      <AnimatePresence>
        {hovered && !disabled && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6, transition: { duration: 0.12 } }}
            transition={spring.snappy}
            className={cn(
              "absolute left-[calc(100%+8px)] z-50",
              "px-3.5 py-2.5 rounded-xl",
              "bg-white/90 backdrop-blur-xl",
              "border border-neutral-200/60",
              "shadow-lg shadow-black/5",
              "whitespace-nowrap pointer-events-none"
            )}
          >
            <div className="text-sm font-semibold text-neutral-800">
              {label}
            </div>
            <div className="text-[11px] text-neutral-400 mt-0.5">
              {description}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Component 4: UserMenu ──────────────────────────────────────────────────

function UserMenu({
  userName,
  userEmail,
  isAdmin,
  compact,
  avatarUrl,
}: {
  userName: string;
  userEmail: string;
  isAdmin?: boolean;
  compact?: boolean;
  avatarUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useClickOutside(ref, () => setOpen(false));

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const initials = getInitials(userName);

  if (compact) {
    return (
      <div
        ref={ref}
        className="relative flex items-center justify-center"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div
          title={userName}
          className={cn(
            "relative flex items-center justify-center w-10 h-10 rounded-[14px] overflow-hidden cursor-pointer",
            !avatarUrl && "bg-gradient-to-br from-neutral-700 to-neutral-900",
            "text-white text-xs font-bold",
            "transition-all duration-200",
            "hover:shadow-md hover:scale-105",
            !avatarUrl && "hover:from-neutral-600 hover:to-neutral-800",
            open && "shadow-md scale-105",
            !avatarUrl && open && "from-neutral-600 to-neutral-800"
          )}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
          {/* Online indicator */}
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#e4e5e9]" />
        </div>

        <SidePopover open={open} anchor="bottom">
          {/* User header */}
          <div className="px-4 pt-5 pb-4 border-b border-neutral-100">
            <div className="flex flex-col items-center text-center gap-2.5">
              <div className="flex items-center justify-center w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-neutral-700 to-neutral-900 text-white text-lg font-bold shrink-0 shadow-sm">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div className="min-w-0 w-full">
                <div className="text-[13px] font-semibold text-neutral-900 truncate">
                  {userName}
                </div>
                <div className="text-[11px] text-neutral-400 truncate">
                  {userEmail}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-1.5">
            <button
              onClick={() => {
                setOpen(false);
                router.push("/settings");
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] text-neutral-600 hover:bg-neutral-50 transition-colors"
            >
              <Settings className="h-3.5 w-3.5 text-neutral-400" />
              Settings
              <ChevronRight className="h-3 w-3 ml-auto text-neutral-300" />
            </button>

            {isAdmin && (
              <button
                onClick={() => {
                  setOpen(false);
                  router.push("/admin/dashboard");
                }}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-neutral-400" />
                Admin Tools
                <ChevronRight className="h-3 w-3 ml-auto text-neutral-300" />
              </button>
            )}
          </div>

          {/* Logout */}
          <div className="p-1.5 pt-0 border-t border-neutral-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] text-red-500 hover:bg-red-50 transition-colors mt-1"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </SidePopover>
      </div>
    );
  }

  // Mobile: inline menu items
  return (
    <div className="p-3 border-t border-neutral-100 space-y-1">
      <div className="flex items-center gap-3 px-3 py-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg overflow-hidden bg-gradient-to-br from-neutral-700 to-neutral-900 text-white text-xs font-bold shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium text-neutral-800 truncate">
            {userName}
          </div>
          <div className="text-xs text-neutral-400 truncate">{userEmail}</div>
        </div>
      </div>
      <button
        onClick={() => router.push("/settings")}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
      >
        <Settings className="h-4 w-4" />
        Settings
      </button>
      {isAdmin && (
        <button
          onClick={() => router.push("/admin/dashboard")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
        >
          <ShieldCheck className="h-4 w-4" />
          Admin Tools
        </button>
      )}
      <button
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        Log out
      </button>
    </div>
  );
}

// ─── Main Sidebar ────────────────────────────────────────────────────────────

export function Sidebar({ isAdmin, userName, userEmail, avatarUrl }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCurrentProjectId(localStorage.getItem(STORAGE_KEY));
  }, []);

  useEffect(() => {
    const match = pathname.match(/\/project\/([^/]+)\//);
    if (match) {
      const slug = match[1];
      localStorage.setItem(STORAGE_KEY, slug);
      setCurrentProjectId(slug);
    }
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const projectHref = (route: string) =>
    currentProjectId ? `/project/${currentProjectId}/${route}` : "#";

  const isRouteActive = (route: string) => pathname.includes(`/${route}`);

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 md:hidden flex items-center justify-center h-10 w-10 rounded-xl bg-white shadow-sm border border-neutral-200"
      >
        <Menu className="h-5 w-5 text-neutral-600" />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        currentProjectId={currentProjectId}
        onSelectProject={setCurrentProjectId}
        isAdmin={isAdmin}
        userName={userName}
        userEmail={userEmail}
        avatarUrl={avatarUrl}
      />

      {/* ── Desktop: 72px icon rail ── */}
      <aside className="hidden md:flex h-screen w-[72px] flex-col items-center py-5 gap-1 shrink-0">
        {/* Logo */}
        <LogoMark />

        {/* Project selector */}
        <div className="mt-4">
          <ProjectSelector
            currentProjectId={currentProjectId}
            onSelectProject={setCurrentProjectId}
          />
        </div>

        {/* Divider */}
        <div className="w-7 border-t border-neutral-200/60 my-3" />

        {/* Nav icons */}
        <nav className="flex flex-col items-center gap-1.5">
          {navItems.map((item) => (
            <NavIconWithTooltip
              key={item.route}
              href={projectHref(item.route)}
              icon={item.icon}
              label={item.label}
              description={item.description}
              isActive={isRouteActive(item.route)}
              disabled={!currentProjectId}
            />
          ))}
        </nav>

        {/* Learn — not project-scoped */}
        <div className="w-7 border-t border-neutral-200/60 my-3" />
        <NavIconWithTooltip
          href="/learn"
          icon={GraduationCap}
          label="Learn"
          description="Learning path & guides"
          isActive={pathname === "/learn"}
        />

        {/* Spacer */}
        <div className="flex-1" />

        {/* User menu */}
        <UserMenu
          userName={userName}
          userEmail={userEmail}
          isAdmin={isAdmin}
          avatarUrl={avatarUrl}
          compact
        />
      </aside>
    </>
  );
}

// ─── Mobile Drawer ──────────────────────────────────────────────────────────

function MobileDrawer({
  open,
  onClose,
  pathname,
  currentProjectId,
  onSelectProject,
  isAdmin,
  userName,
  userEmail,
  avatarUrl,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  currentProjectId: string | null;
  onSelectProject: (id: string) => void;
  isAdmin?: boolean;
  userName: string;
  userEmail: string;
  avatarUrl?: string | null;
}) {
  const router = useRouter();
  const { data: projects } = trpc.project.list.useQuery();

  const handleSelect = (slug: string) => {
    localStorage.setItem(STORAGE_KEY, slug);
    onSelectProject(slug);
    onClose();
    router.push(`/project/${slug}/build`);
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 flex-col bg-white shadow-xl transition-transform duration-200 md:hidden",
        open ? "translate-x-0 flex" : "-translate-x-full hidden"
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-neutral-100">
        <Link
          href="/projects"
          className="flex items-center gap-2.5 font-bold text-lg text-neutral-800"
        >
          <Image
            src="/favicon.png"
            alt="Ztris"
            width={26}
            height={26}
            className="rounded-md"
          />
          Ztris
        </Link>
        <button
          onClick={onClose}
          className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-neutral-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-auto">
        {/* Project list */}
        <div className="p-3 space-y-1">
          <div className="text-[10px] font-semibold text-neutral-300 uppercase tracking-wider px-3 pt-1 pb-1">
            Projects
          </div>
          {projects?.map((project) => {
            const isActive = project.slug === currentProjectId;
            return (
              <button
                key={project.id}
                onClick={() => handleSelect(project.slug)}
                className={cn(
                  "flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-neutral-100 text-neutral-900"
                    : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
                )}
              >
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  style={{
                    background: project.lineColor
                      ? `rgb(${project.lineColor})`
                      : "#14b8a6",
                  }}
                >
                  {project.name[0]?.toUpperCase()}
                </div>
                <span className="truncate">{project.name}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="px-3 pb-3 space-y-1">
          <div className="text-[10px] font-semibold text-neutral-300 uppercase tracking-wider px-3 pt-2 pb-1">
            Navigation
          </div>
          {navItems.map((item) => {
            const href = currentProjectId
              ? `/project/${currentProjectId}/${item.route}`
              : "#";
            const isActive = pathname.includes(`/${item.route}`);
            const disabled = !currentProjectId;
            return (
              <Link
                key={item.route}
                href={href}
                onClick={(e) => {
                  if (disabled) e.preventDefault();
                }}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-neutral-100 text-neutral-900"
                    : disabled
                      ? "text-neutral-300 cursor-not-allowed"
                      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                <span className="ml-auto text-[11px] text-neutral-300 font-normal">
                  {item.description}
                </span>
              </Link>
            );
          })}

          {/* Learn link */}
          <Link
            href="/learn"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              pathname === "/learn"
                ? "bg-neutral-100 text-neutral-900"
                : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
            )}
          >
            <GraduationCap className="h-4 w-4" />
            Learn
            <span className="ml-auto text-[11px] text-neutral-300 font-normal">
              Guides & tutorials
            </span>
          </Link>
        </div>
      </nav>

      {/* Mobile user menu */}
      <UserMenu userName={userName} userEmail={userEmail} isAdmin={isAdmin} avatarUrl={avatarUrl} />
    </aside>
  );
}
