/**
 * Filter component with dropdown menus for Data Type, File Type, and File Size.
 * Handles filter state, search within submenus, unit conversion.
 */
import React, { useState, useEffect } from "react";
import {
  Box,
  Menu,
  MenuItem,
  IconButton,
  useTheme,
  Checkbox,
  TextField,
  Select,
  Typography,
  List,
  ListItem,
  InputAdornment,
  SelectChangeEvent
} from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CustomButton from "../Common/Button";
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ClearIcon from '@mui/icons-material/Clear';
import { enqueueSnackbar } from "notistack";

export default function Filter({
  setfileSize,
  setDataType,
  setFileType,
  subMenus
}): JSX.Element {
  const theme = useTheme();
  const [anchorEle, setAnchorEle] = useState<null | HTMLElement>(null);
  const [subMenuAnchorEle, setSubMenuAnchorEle] = useState<null | HTMLElement>(null);
  const [subMenuIndex, setSubMenuIndex] = useState<number | null>(null);
  const [minSize, setMinSize] = useState<string>("0");
  const [maxSize, setMaxSize] = useState<string>("0");
  const [minUnit, setMinUnit] = useState<string>("KB");
  const [maxUnit, setMaxUnit] = useState<string>("KB");
  const [checkFilter, setCheckFilter] = useState<{ [key: string]: boolean }>({});
  const [searchText, setSearchText] = useState("");
  const [miniFile, setMiniFile] = useState<number>(0);
  const [maxFile, setMaxFile] = useState<number>(0);

  const menuItems = ["Data Type", "File Type", "File Size"];

  const [checkDateType, setCheckDateType] = useState(() => {
    const types = {};
    subMenus[0].forEach(item => { types[item] = false; });
    return types;
  });

  const [checkFileType, setCheckFileType] = useState(() => {
    const types = {};
    subMenus[1].forEach(item => { types[item] = false; });
    return types;
  });

  // Convert file size unit
  const mini = minUnit === "MB" ? parseInt(minSize) * 1024 * 1024
    : minUnit === "GB" ? parseInt(minSize) * 1024 * 1024 * 1024
      : minUnit === "KB" ? parseInt(minSize) * 1024
        : parseInt(minSize);
  const max = maxUnit === "MB" ? parseInt(maxSize) * 1024 * 1024
    : maxUnit === "GB" ? parseInt(maxSize) * 1024 * 1024 * 1024
      : maxUnit === "KB" ? parseInt(maxSize) * 1024
        : parseInt(maxSize);

  useEffect(() => {
    setfileSize([miniFile, maxFile]);
  }, [miniFile, maxFile]);

  useEffect(() => {
    const selected = Object.entries(checkDateType).filter(([_, v]) => v).map(([k]) => k);
    setCheckFilter(prev => ({ ...prev, "Data Type": selected.length > 0 }));
    setDataType(selected);
  }, [checkDateType]);

  useEffect(() => {
    const selected = Object.entries(checkFileType).filter(([_, v]) => v).map(([k]) => k);
    setCheckFilter(prev => ({ ...prev, "File Type": selected.length > 0 }));
    setFileType(selected);
  }, [checkFileType]);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEle(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEle(null);
    setSubMenuAnchorEle(null);
    setSubMenuIndex(null);
    setSearchText("");
  };

  const handleCloseSub = () => {
    setSubMenuAnchorEle(null);
    setSubMenuIndex(null);
    setSearchText("");
  };

  const handleSubMenu = (index: number, event: React.MouseEvent<HTMLElement>) => {
    setSubMenuAnchorEle(event.currentTarget);
    setSubMenuIndex(index);
    setSearchText("");
  };

  const handleMinUnitChange = (event: SelectChangeEvent) => { setMinUnit(event.target.value); };
  const handleMaxUnitChange = (event: SelectChangeEvent) => { setMaxUnit(event.target.value); };

  // Handle the checkboxs in sub menu
  const handleSubMenuCheck = (menuIndex: number, item: string) => {
    const setFunc = menuIndex === 0 ? setCheckDateType : setCheckFileType;
    const state = menuIndex === 0 ? checkDateType : checkFileType;

    if (item === "All") {
      const newVal = !state["All"];
      const updated = Object.fromEntries(Object.keys(state).map(key => [key, newVal]));
      setFunc(updated);
    } else {
      const updated = { ...state, [item]: !state[item], All: false };
      const allChecked = Object.entries(updated).filter(([key]) => key !== "All").every(([_, v]) => v);
      if (allChecked) updated["All"] = true;
      setFunc(updated);
    }
  };

  const subMenuCheckState = (menuIndex: number, item: string) => {
    return menuIndex === 0 ? checkDateType[item] : checkFileType[item];
  };

  // Handle the Apply button for file size
  const handleApplyClick = () => {
    if ( minSize === "" || maxSize === "" || Number(minSize) < 0 || Number(maxSize) <= 0 || mini >= max) {
      enqueueSnackbar("Please provide a valid size.", { variant: "error" });
      setCheckFilter(prev => ({ ...prev, "File Size": false }));
    } else {
      setCheckFilter(prev => ({ ...prev, "File Size": true }));
      setMiniFile(mini);
      setMaxFile(max);
    }
  };

  // Handle the checkboxs in menu
  const handleMenuCheck = (item) => {
    setCheckFilter(prev => ({ ...prev, [item]: false }));
    if (item == "Data Type") {
      if (checkFilter[item]) {
        setCheckDateType(prev =>
          Object.fromEntries(
            Object.keys(prev).map(key => [key, false])
          )
        );
      } else {
        setCheckDateType(prev =>
          Object.fromEntries(
            Object.keys(prev).map(key => [key, true])
          )
        );
      }
    } else if (item == "File Type") {
      if (checkFilter[item]) {
        setCheckFileType(prev =>
          Object.fromEntries(
            Object.keys(prev).map(key => [key, false])
          )
        );
      } else {
        setCheckFileType(prev =>
          Object.fromEntries(
            Object.keys(prev).map(key => [key, true])
          )
        );
      }
    } else {
      setMinSize("0");
      setMaxSize("0");
      setMaxUnit("KB");
      setMinUnit("KB");
      setMiniFile(0);
      setMaxFile(0);
    }
  }

  const checkboxList = () => {
    const currentList = subMenuIndex !== null ? subMenus[subMenuIndex] : [];
    const filtered = currentList.filter(item =>
      item.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
      <Box sx={{ width: 250 }}>
        <TextField
          placeholder="Search"
          fullWidth
          size="small"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          InputProps={{
            endAdornment: searchText && (
              <InputAdornment position="end" sx={{ height: "100%", display: "flex", alignItems: "center" }} >
                <IconButton size="small" onClick={() => setSearchText("")}>
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <List dense>
          {filtered.map((item) => (
            <ListItem key={item} sx={{ py: 0.5 }} disablePadding onClick={() => handleSubMenuCheck(subMenuIndex!, item)}>
              <Checkbox
                checked={subMenuCheckState(subMenuIndex!, item)}
                sx={{ transform: "scale(0.8)", mr: 1 }}
                data-testid={`filtered-${item}`}
              />
              {item}
            </ListItem>
          ))}
        </List>
      </Box>
    );
  };

  return (
    <Box>
      <CustomButton
        variant="text"
        aria-label="Filter"
        label="Filter"
        startIcon={<TuneIcon />}
        endIcon={<KeyboardArrowDownIcon />}
        onClick={handleClick}
        style={{ color: theme.palette.text.primary }}
      />
      {/* Menu */}
      <Menu
        anchorEl={anchorEle}
        open={Boolean(anchorEle)}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { '& ul': { padding: 0 } } } }}
      >
        {menuItems.map((item, index) => (
          <MenuItem key={index} divider={index === menuItems.length - 1} sx={{ cursor: "default" }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
              <Box display="flex" alignItems="center">
                <Checkbox 
                  indeterminate = {(item === "Data Type" && checkFilter[item] && !checkDateType["All"]) 
                  || (item === "File Type" && checkFilter[item] && !checkFileType["All"])}
                  checked={(item === "File Size" && !!checkFilter[item]) 
                  || (item === "File Type" && !!checkFileType["All"])
                  || (item === "Data Type" && !!checkDateType["All"])} 
                  sx={{ transform: "scale(0.8)", mr: 1 }} 
                  onClick={() => handleMenuCheck(item)}
                />
                {item}
              </Box>
              <IconButton size="small" 
                onClick={(e) => handleSubMenu(index, e)}
                aria-label={`expand ${item.toLowerCase()}`}
                data-testid={`expand-${item.toLowerCase()}`}>
                <AddCircleOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
          </MenuItem>
        ))}

        <MenuItem 
          disabled = {Object.values(checkFilter).every(value => !value)}
          onClick={() => {
          setCheckDateType(prev => Object.fromEntries(Object.keys(prev).map(k => [k, false])));
          setCheckFileType(prev => Object.fromEntries(Object.keys(prev).map(k => [k, false])));
          setMinSize(""); setMaxSize(""); setMiniFile(0); setMaxFile(0);
          setCheckFilter({});
        }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" sx={{ gap: '68px' }}>
            Clear all filters
            <IconButton size="small" disableRipple sx={{ '&:hover': { backgroundColor: "transparent" } }}>
              <HighlightOffIcon fontSize="small" />
            </IconButton>
          </Box>
        </MenuItem>
      </Menu>

      {/* sub menu */}
      <Menu
        anchorEl={subMenuAnchorEle}
        open={Boolean(subMenuAnchorEle)}
        onClose={handleCloseSub}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { ml: 1.6, px: 2, py: 1 } } }}
      >
        {(subMenuIndex === 0 || subMenuIndex === 1) && checkboxList()}

        {subMenuIndex === 2 && (
          <Box sx={{ width: "350px" }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Typography mb={0.6}> Min </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField type="number" value={minSize} onChange={(e) => setMinSize(e.target.value)} inputProps={{ min: 0, step: 'any', 'data-testid': 'min-input' }} />
                  <Select value={minUnit} onChange={handleMinUnitChange} data-testid="min-size-unit">
                    <MenuItem value="KB" data-testid="min-KB">KB</MenuItem>
                    <MenuItem value="MB" data-testid="min-MB">MB</MenuItem>
                    <MenuItem value="GB" data-testid="min-GB">GB</MenuItem>
                  </Select>
                </Box>
              </Box>

              <Box sx={{ width: 30, textAlign: 'center', fontWeight: '500', paddingTop: 3 }}> to </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Typography mb={0.6}> Max </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField type="number" value={maxSize} onChange={(e) => setMaxSize(e.target.value)} inputProps={{ min: 0, step: 'any','data-testid': 'max-input',}}/>
                  <Select value={maxUnit} onChange={handleMaxUnitChange} data-testid="max-size-unit">
                    <MenuItem value="KB" data-testid="max-KB">KB</MenuItem>
                    <MenuItem value="MB" data-testid="max-MB">MB</MenuItem>
                    <MenuItem value="GB" data-testid="max-GB">GB</MenuItem>
                  </Select>
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <CustomButton size="small" label="Apply" onClick={() => { handleApplyClick(); setSubMenuAnchorEle(null); }}  data-testid="apply-size-filter"/>
            </Box>
          </Box>
        )}
      </Menu>
    </Box>
  );
}
