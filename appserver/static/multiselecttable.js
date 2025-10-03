require(
[
    'underscore',
    'jquery',
    'splunkjs/mvc',
    'splunkjs/mvc/tableview', // Library for table function
    'splunkjs/mvc/searchmanager', // Used for doing searches through JS
    'splunkjs/mvc/simplexml/ready!'
], function(_, $, mvc, TableView, SearchManager)
{

    var selected_alerts_array = [];
    // When splice is called on this array, also check whether alert close button should be shown.
    selected_alerts_array.splice = function() 
    {   
        deleted_elem = Array.prototype.splice.apply(this, arguments);  
        hideClosingButton(this); 
        return deleted_elem;
    };
    
    // Only show multi close button when any selected.
    function hideClosingButton(array) 
    {
        var div_close = document.getElementById("div_close_alerts");
        if (array.length == 0) 
        {
            // Show close button
            div_close.style.display = "none";
        } 
        else 
        {
            // Hide button
            div_close.style.display = "block";
        }
        console.log("[DEBUG] Changing display of Close Button");
        console.log(selected_alerts_array);
    };

    function getAllSearches(){
        // Find all searches
        var searches = [];
        var componentsAttributes = mvc.Components._previousAttributes; 
        for(var key in componentsAttributes){
            if(componentsAttributes.hasOwnProperty(key)){
                var attr = componentsAttributes[key];
                if(attr instanceof SearchManager){
                    searches.push(attr.id);
                }
            }
        }
        return searches;
    }

    function refreshSearches(searches)
    {
        if (!searches) 
        { 
            console.log("[DEBUG] No searches has been passed.");
            return
        }
        for (var i = 0; i < searches.length; ++i)
        {
            console.log("[DEBUG] Refreshing search: " + searches[i]);
            mvc.Components.get(searches[i]).startSearch();    
        }
    }

    // Cell renderer is run on one column at a time.
    var CustomRangeRenderer = TableView.BaseCellRenderer.extend(
    {
        canRender: function(cell) 
        {
            return _(['Select']).contains(cell.field);
        },
        render: function($td, cell) 
        {
            var a = $('<div>').attr({"id":"chk-sourcetype"+cell.value,"value":cell.value}).addClass('checkbox_multiselect').click(function() 
            {
                // console.log("checked",$(this).attr('class'));
                // console.log("checked",$(this).attr('value'));
                //console.log($(this).attr('row'));
                if($(this).attr('class')==="checkbox_multiselect")
                {
                    // Add the selected alarm to end of array.
                    selected_alerts_array.splice(-1, 0, $(this).attr('value'));

                    // Add class for CSS to show the checked mark.
                    $(this).addClass("checked");
                }
                else 
                {
                    // Remove the class showing a checked mark.
                    $(this).removeClass("checked");
                    
                    // Håndterer at fjerne elementer igen når de bliver deselected.
                    var i = selected_alerts_array.indexOf($(this).attr('value'));
                    if(i != -1) 
                    {
                        selected_alerts_array.splice(i, 1);
                    }
                }
                console.log(selected_alerts_array.values());
            }).appendTo($td); // $td references the column html table element
        }
    });

    var CustomRowRenderer = TableView.BaseRowExpansionRenderer.extend(
    {
        // Do per row rendering?
    });
    
    function update_tables(tableIDs = [], zCellRenderer) 
    {
        for (i=0; i<tableIDs.length; i++) 
        {
            var dashboard = mvc.Components.get(tableIDs[i]);
            if(typeof(dashboard)!="undefined") 
            {
                dashboard.getVisualization(function(tableView) 
                {
                    // Do stuff to the table here. 
                    // TODO Expand alarm when general row is pressed

                    // Add custom cell renderer and force re-render
                    if (zCellRenderer != null)
                    {
                        tableView.table.addCellRenderer(new zCellRenderer());
                    }
                    tableView.table.render();
                });
            }
        }
    }

    //List of table IDs
    var tableIDs = ["alert_overview"]; // OBS ID på tables som skal have tilføjet multiselect funktionalitet. 
    update_tables(tableIDs, CustomRangeRenderer);

    function kvstore_setvalue(search_man, kvname, arr_sid, kvpairs) 
    {
        // Check if field is acceptable field for kvstore

        // Check if kvname exists as kvstore

        var field = kvpairs[0];
        var value = kvpairs[1];

        var save_search = '| makeresults '
            + '| eval sid="' + arr_sid.join(",") + '"'
            + ', last_updated=now()'
            + ', assignee="' + Splunk.util.getConfigValue("USERNAME") + '"' // Save assignee as the user who closes the alarms.
            + ', ' + field + '="' + value + '"' // Conclusion is the same for all the closed alarms.
            + '| makemv delim="," sid | mvexpand sid | table sid, conclusion, assignee, last_updated | outputlookup key_field=sid ' + kvname;

        search_man.settings.set("search", save_search)
        search_man.startSearch(); 
    };    

    var save_alert_metadata  = new SearchManager({
        id: "save_alert_metadata",
        autostart: "false"
    });
    save_alert_metadata.on("search:done", function (state, job)
    {
        console.log("[DEBUG] Save metadata search done.");
        alert("Please wait a couple seconds for processing...");

        // Deselect selected alarms. Should they always be though?
        selected_alerts_array.splice(0, selected_alerts_array.length);

        refreshSearches(["search_alarms", "SAM_base"]);

    });
        
    $(document).ready( function () 
    {
        // Button functionality for closing alarms
        $("#close_alerts").on("click", function (e) 
        {
            e.preventDefault();
            console.log("[DEBUG] Running Close_Alerts...");

            // Promt the user for a conclustion/reeasoning for closing the alarms.
            var conclusion = prompt("Enter conclusion for closing these alarms", "False Positive");
            if (conclusion == null || conclusion == '')
            {
                console.log("[WARNING] Aborted closing. No conclusion");
                return
            }
            else if (conclusion.indexOf("\"") > -1)
            {
                console.log("[WARNING] Conclusion cannot contain the following characters: \"");
                return
            }

            console.log("[DEBUG] Conclusion: " + conclusion);

            kvstore_setvalue(save_alert_metadata, "SAM_lookup", selected_alerts_array, ["conclusion", conclusion]);
        });

        // Button functionality for assigning user to alarms
        $("#assign_alerts").on("click", function (e) 
        {
            e.preventDefault();
            let current_user = Splunk.util.getConfigValue("USERNAME");
            //let current_user = prompt("");

            if (current_user == null || current_user == '') 
            {
                console.log("[DEBUG] Aborted: No user identified");
                return
            }

            console.log("[DEBUG] Assigning {" + current_user + "} to Alerts.");

            kvstore_setvalue(save_alert_metadata, "SAM_lookup", selected_alerts_array, ["assignee", current_user]);
        });

    });
}); 

