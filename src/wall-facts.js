// What is known about each wall picture before it is painted, so the buildings can go up while the painters (src/painter.js) are still at work.
// Each name ends in a number: 1 if the strip between two bays is bare wall, 2 if it is brick, 4 if it has lettering, added together.
// They stand in the order that building asks for them. If a wall changes so that its number is wrong, the page says so in the console. A wall that is not here is painted when asked for.
(function (SC) {
  'use strict';
  const LIST = {
    city:
      'lovestone1 lovestripe1 lovebrick3 lovebase1 coremore_manter2 coresouth_hall3 limebase1 coremore_bessey3 coremore_annexside3 corenorth_fins3 ' +
      'corenorth_foot0 keystone3 kauf3 coresouth_morrill3 icon_porch1 north_navy3 north_bare3 plant_plain3 north_red1 gaps_hawk3 north_hcc1 eastedge_rail3 ' +
      'eastedge_foot1 north_vill3 north_villbase1 north_abel1 abelbase0 north_sandoz1 dormbase3 wick3 wickbay3 garage1 north_champ0 north_arch1 fomer1 ' +
      'fomerbase3 eastedge_bay3 eastedge_north1 eastedge_stone1 eastedge_yard3 artswest_temple3 artswest_groove1 artswest_cube3 artswest_visitor3 ' +
      'artswest_blush3 artswest_link3 admissions1 glazed2 coremore_canfield3 andersen0 coremore_rich3 coremore_arch3 icon_archfoot3 hdrwall1 timber1 ' +
      'artswest_lied1 artswest_liedbase0 artswest_liedglass0 pavilion0 woods0 dinette1 stairglass0 dormtan1 redfront0 tanfront0 hay_deck1 hay_arches3 ' +
      'plainwall1 barebrick3 whitewindow2 museum0 loft3 shop0 firest3 ornate1 cream3 casement3 eastedge_ribdeck1 rubblebase1 eastedge_deck3 eastedge_ivy3 ' +
      'hay_base1 hay_corner3 north_jorg2 north_jorgn2 greek_knoll3 ashlar1 glassbase0 row_gamma3 plainstone1 blueglass0 eastedge_suite2 darkbrick3 ribbon0 ' +
      'eastedge_dark3 eastedge_olive3 hawk_win1 hawk_box0 hawk_prism0 hawk_low0 paleglass0 cather3 whitebrick3 fifty3 blockbase1 fiftytop1 north_scott3 ' +
      'labglass0 white1 row_ach3 timbered1 tudorstone1 row_kappa3 row_chi1 arched1 greek_blue3 greek_bluelow3 greek_psi3 greek_psilow3 row_tri3 ' +
      'greek_triblock3 row_luth1 row_luthlow1 row_sae3 row_nu3 row_sig3 row_dtd3 glass0 greek_shut3 row_theta3 greek_churchwin3 greek_church3 greystone1 ' +
      'duskbrick3 beta3 greek_tri3 claybuff1 greek_kd3 marks3 marksbrick3 dark1 greek_lobby0 factorywin3 darkfront0 hay_nrc2 hay_suites1 embassybase3 ' +
      'gothicbrick3 academy0 eastedge_mixred1 eastedge_tan1 creditu3 porchglass0 office1 eastedge_arch1 greyfront0 eastedge_cafe3 eastedge_red3 precastdeck1 ' +
      'shed1 eastedge_pane1 health0 charcoal1 lied741 hay_5013 coresouth_colis3 north_crec1 icon2_cookrib1 icon2_cookbase0 edw_side2 edw_link0 edw_end3 ' +
      'henz_wing2 henz_porch1 henz_bare3 stadium_north3 coremore_brace3 coremore_bracefoot3 north_behlen0 artswest_tanwall3 balcony1 haymarket_yard1 redsmall3 ' +
      'goldbrick3 kindler1 swanson3 towndeck1 eastedge_row3 tan3 brut1 brickband2 plant_vault1 north_cool1 plant_tower1 stadium_wing0 stadium_low1 icon_grid0 ' +
      'icon_stair2 icon_old3 icon_oldfoot1 coresouth_canfield3 eastedge_ribs1 eastedge_black3 artswest_metal1 artswest_yard3 eastedge_court2 greek_nei3 ' +
      'greek_neiarch3 greek_neistone1 lovenorth3 lovenorthlow0 icon2_hamfoot1 icon2_hamslot1 icon2_hamtop1 artswest_pebble1 keystonedark3 coresouth2_pound3 ' +
      'icon2_trav1 icon2_hall0 corenorth_ends3 coremore_besseytop3 coremore_annex3 corenorth_kauf3 tallbay1 plant_bay3 plant_side3 plant_wing3 plant_south3 ' +
      'plant_low3 plant_tall3 teach_side3 edw_metal1 teach_door3 teach_tall3 teach_pier3 teach_arc3 gaps_hawkarch3 deck_open3 north_villtop1 sandoz_end1 ' +
      'coresouth_bare3 coresouth_brick3 coresouth_south7 coresouth_tower1 coresouth_plain1 coresouth_flank3 buffblank3 coremore_richtop3 darkglass0 tanpanel1 ' +
      'dine_dock1 dormplain1 halls_glass1 hay_stair3 hay_blue0 north_jglass0 stucco1 barestone1 coresouth_selleck3 stairbuff1 coresouth_framed3 climb1 ' +
      'eastedge_base1 eastedge_cream1 hawk_vent1 hawk_front0 hawk_stone1 hawk_slots0 hawk_east1 hawk_west0 creambase1 north_oth3 neb_wall3 ercbase1 north_erc1 ' +
      'coresouth_silver1 coresouth_plum3 chapel3 greek_chimney3 whitegrid0 hay_nrcbase1 academybase3 academyred1 olive3 north_sapp3 edw_glass0 edw_west2 ' +
      'edw_bay3 edw_slot0 edw_mid2 edw_south2 edw_court0 henz_panel0 greek_dgside3 greek_kdside1 artswest_slot0 icon2_kiewit0 icon2_slate1 icon2_truss1 ' +
      'archdoor1 precast0 corenorth_link1 eastedge_courtlow2 eastedge_siding1 corenorth_kwalk3 corenorth_pwalk3 eastedge_seam1 eastedge_brick3 eastedge_pane21 ' +
      'eastedge_plain1 eastedge_char1 eastedge_white1 eastedge_night0 eastedge_render1 eastedge_courtend3 eastedge_shop0 eastedge_slot0 eastedge_garagebay1 ' +
      'eastedge_denney1 eastedge_screen1 coresouth_curve5 coresouth_arcade3 coresouth_corner3 coresouth_glazing3 coresouth_clay3 coresouth_colbay3 ' +
      'coresouth2_teach7 coremore_west3 coremore_dentil1 coremore_porch3 coremore_brick3 coremore_averyend3 coremore_averydoor3 coremore_averymid3 ' +
      'coremore_hamtower1 coremore_hamend1 coremore_union3 coremore_brown3 coremore_navy1 icon2_cookbrick3 icon2_hamopen1 q_derelict1 q_cream0 q_stripmall1 q_wood1',
    east:
      'ic_ag3 buffbase1 ic2_plant3 ic2_hall3 ic2_tan1 white1 tan3 agcom3 agcombase1 dairy3 creamarch1 ic_dins0 ecwest_massen2 ecwest_brown3 media3 casement3 ' +
      'parksglass0 hardin1 hardinbase0 barebuff1 eastbits_metal0 el_block1 ic_store3 brut1 plainwall1 turqwall1 georgian3 buff3 el_timber2 eceast_barkw3 ' +
      'eceast_bark3 eceast_barkl3 ic_lawlow3 ic_lawglass1 eceast_law2 eceast_lawbay3 clinic3 eceast_brick3 eceast_glass0 eceast_metal1 eceast_dent2 ' +
      'eceast_dentglass0 cream3 redsmall3 ic2_shed1 eceast_keim2 eceast_lobby0 buffhall3 buffarch1 eceast_plain3 mussehl3 tanslot3 finglass0 ic2_chasew3 ' +
      'ecwest_newkirk3 georgeshut3 quilt3 eastbits_glass1 el_taupe1 el_shop3 el_brick3 el_pale1 el_wine1 el_slit3 ecmore_louvre1 shed1 eastbits_barn1 ' +
      'eastbits_shed1 el_panel1 el_lab1 eastbits_head1 tank1 dark1 brickband2 el_garage1 checker1 ic_white3 ic2_steel1 ic2_splint3 ic2_red1 ic2_louvre3 ' +
      'ecwest_shed3 ic2_unit1 agro1 siding3 eceast_shed1 el_board1 ic2_vet3 vdc0 barestone1 redgrid3 ic2_cool1 ic_hardin3 agcomtop3 archdoor1 ecwest_plain3 ' +
      'ic_fascia1 ic_unionrow3 ecwest_unionrib2 ic_vent1 parksbase3 el_row2 el_grocer2 el_white1 eceast_top1 tealstrip3 ic2_bays1 labs3 ic2_chase3 ic2_chasen3 ' +
      'el_top1 ecmore_tank1 el_whiteblock1 ic2_annex3 eastbits_roll1 ic2_tank1 ic_hardend3 ic_proww2 ic_prows2 ic_unionn3 ic_unionhigh2 ic_corner2 ic_cornerw2 ' +
      'ic_wing2 ic_bark2 ic2_dairyw2 ic2_dairye2 ic2_porch2 ic2_arch2 ic2_panel3 ic2_bay3 ic2_pane1 ic2_gate1 ic2_dark1 ic2_dock1 ic2_exit1 ic2_walled3 ' +
      'ic2_pwin1 ic2_pdoor1 ic2_proll1 ic2_pvent1 ic2_dockdoor1 ic2_shut1',
  };
  SC.WALL_FACTS = {}; SC.WALLS_OF = {};
  for (const id in LIST) SC.WALLS_OF[id] = LIST[id].split(' ').map((w) => { const k = w.slice(0, -1); SC.WALL_FACTS[k] = +w.slice(-1); return k; });
})((globalThis.SC = globalThis.SC || {}));
