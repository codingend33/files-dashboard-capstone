/**
 * Display a set of chips for showing fileType/dataType/filename.
 * Including: mouse hover and dynamic display tags
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { Box, Popper, Paper, Typography } from "@mui/material";
import CustomChip from "../Common/Chip";
import { chipColours } from "../../Themes/colours";
import { corePalette } from "../../Themes/colours";

interface TypeLabelProps {
  items: string[];
  title?: string;
  variant?: "file" | "patient" | "filename";
}

const TypeLabel: React.FC<TypeLabelProps> = ({ items, title, variant = "file" }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [maxVisible, setMaxVisible] = useState(0);// default
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  if (!items || items.length === 0) return null;

  // Determine the chip background color based on the variant type
  const resolvedBackground =
  variant === "patient"
    ? chipColours.chipGreyBg
    : variant === "filename"
      ? corePalette.blank
      : chipColours.chipDisabledBg;
      
  // Measure the width of the chip to determine the number of displays
      useLayoutEffect(() => {
    const updateVisibleCount = () => {
      if (!containerRef.current || !measureRef.current) return;

      const containerWidth = containerRef.current.offsetWidth;
      const measureItems = measureRef.current.children;
      if (measureItems.length === 0) return;

      let usedWidth = 0;
      let count = 0;

      for (let i = 0; i < measureItems.length; i++) {
        const child = measureItems[i] as HTMLElement;
        const childWidth = child.offsetWidth + 4;
        if (usedWidth + childWidth > containerWidth - 60) {
          break;
        }
        usedWidth += childWidth;
        count++;
      }

      setMaxVisible(Math.max(count, 1));
    };

    const observer = new ResizeObserver(updateVisibleCount);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    updateVisibleCount();

    return () => observer.disconnect();
  }, [items]);

  const visibleItems = items.slice(0, maxVisible);
  const hiddenItems = items.slice(maxVisible);
  const handleMouseEnter = () => {
    if (containerRef.current) setAnchorEl(containerRef.current);
  };
  const handleMouseLeave = () => setAnchorEl(null);

  return (
    <>{/* display area */}
      <Box
        ref={containerRef}
        display="flex"
        overflow="hidden"
        gap={0.5}
        sx={{ whiteSpace: "nowrap" }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* show visiable area */}
        {visibleItems.map((item, index) => (
          <CustomChip
            key={index}
            label={typeof item === 'string' ? item.toUpperCase() : ''}
            colour={chipColours.chipGreyText}
            backgroundColour={resolvedBackground}
            fontWeight="bold"
            size="medium"
            sx={{
              display: "inline-flex",
              maxWidth: 220,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          />
        ))}

        {/* + n */}
        {hiddenItems.length > 0 && (
          <Typography
          variant="caption"
          sx={{
            ml: 0.5,
            alignSelf: "center",
            fontWeight: "bold",
            fontSize: "0.75rem",
            minWidth: '24px',
            color: chipColours.chipGreyText,
          }}
        >
          +{hiddenItems.length}
        </Typography>
        )}
      </Box>

      <Box
        ref={measureRef}
        sx={{
          position: "absolute",
          top: "-1000px",
          visibility: "hidden",
          display: "flex",
          gap: 0.5,
          whiteSpace: "nowrap",
        }}
      >
        {items.map((item, index) => (
          <CustomChip
            key={`measure-${index}`}
            label={typeof item === 'string' ? item.toUpperCase() : ''}
            colour={chipColours.chipGreyText}
            backgroundColour={resolvedBackground}
            fontWeight="bold"
            size="medium"
            sx={{
              display: "inline-flex",
              maxWidth: 220,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          />
        ))}
      </Box>

      {/* Hover to expand popup type detail */}
      <Popper open={Boolean(anchorEl)} anchorEl={anchorEl} placement="bottom-start" sx={{ zIndex: 1 }}>
        <Paper
          sx={{
            mt: 1,
            p: 1,
            bgcolor: "#FAFBFC",
            boxShadow: 3,
            maxWidth: 600,
            borderRadius: 2,
          }}
        >
          {title && (
            <>
              <Typography fontSize={12} fontWeight="bold" mb={0.5}>
                {title}
              </Typography>
              <Box height="1px" width="100%" bgcolor="grey.300" mb={1} />
            </>
          )}
          <Box display="flex" gap={0.5} flexWrap="wrap">
            {items.map((item, index) => (
              <CustomChip
                key={index}
                label={typeof item === 'string' ? item.toUpperCase() : ''}
                colour={chipColours.chipGreyText}
                backgroundColour={resolvedBackground}
                fontWeight="bold"
                size="medium"
              />
            ))}
          </Box>
        </Paper>
      </Popper>
    </>
  );
};

export default TypeLabel;
