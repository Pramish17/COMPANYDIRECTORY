// All endpoints are served from this app's own PHP backend (relative path),
// so the same code works on XAMPP locally and on the live host.
var path = "libs/php/";

// Holds the currently applied personnel filter so that refresh / search
// keep it in place. Multi-user solution: data is always re-fetched, never cached.
var personnelFilter = { departmentID: "", locationID: "" };

// =================================================================
// TABLE LOADERS
// =================================================================

// Builds a single centred row shown when a query (or filter/search) returns
// no rows, so the user gets clear feedback instead of an empty table.
function noRecordsRow(colspan, message) {
  return $("<tr>").append(
    $("<td>", {
      colspan: colspan,
      "class": "text-center text-muted py-3",
      text: message
    })
  );
}

// One consistent "no results" message for every tab. The search box is global,
// so the wording is identical whether the user is on Personnel, Departments or
// Locations.
function noResultsMessage() {
  var term = $("#searchInp").val().trim();
  return term ? 'No record found matching "' + term + '"' : "No records found.";
}

function loadPersonnel() {

  $.ajax({
    url: path + "getAllPersonnel.php",
    type: "POST",
    dataType: "json",
    data: {
      departmentID: personnelFilter.departmentID,
      locationID: personnelFilter.locationID,
      search: $("#searchInp").val()
    },
    success: function (result) {

      if (result.status.code == 200) {

        $("#personnelTableBody").html("");

        if (result.data.length === 0) {
          $("#personnelTableBody").append(noRecordsRow(5, noResultsMessage()));
        }

        $.each(result.data, function () {

          // Build the row from jQuery objects so all values are safely
          // escaped (never injected as raw HTML).

          var editBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm",
            "data-bs-toggle": "modal",
            "data-bs-target": "#editPersonnelModal",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-pencil fa-fw" }));

          var deleteBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm",
            "data-bs-toggle": "modal",
            "data-bs-target": "#deletePersonnelModal",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-trash fa-fw" }));

          var row = $("<tr>")
            .append($("<td>", {
              "class": "align-middle text-nowrap",
              text: this.lastName + ", " + this.firstName
            }))
            .append($("<td>", {
              "class": "align-middle text-nowrap d-none d-md-table-cell",
              text: this.department == null ? "" : this.department
            }))
            .append($("<td>", {
              "class": "align-middle text-nowrap d-none d-md-table-cell",
              text: this.location == null ? "" : this.location
            }))
            .append($("<td>", {
              "class": "align-middle text-nowrap d-none d-md-table-cell",
              text: this.email
            }))
            .append($("<td>", { "class": "text-end text-nowrap" })
              .append(editBtn, " ", deleteBtn));

          $("#personnelTableBody").append(row);

        });

      } else {
        $("#personnelTableBody").html("<tr><td>Error retrieving data</td></tr>");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#personnelTableBody").html("<tr><td>Error retrieving data</td></tr>");
    }
  });
}

function loadDepartments() {

  $.ajax({
    url: path + "getAllDepartments.php",
    type: "POST",
    dataType: "json",
    data: {
      // Shared search box persists across tabs; pass its value to the query.
      search: $("#searchInp").val()
    },
    success: function (result) {

      if (result.status.code == 200) {

        $("#departmentTableBody").html("");

        if (result.data.length === 0) {
          $("#departmentTableBody").append(noRecordsRow(3, noResultsMessage()));
        }

        $.each(result.data, function () {

          var editBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm",
            "data-bs-toggle": "modal",
            "data-bs-target": "#editDepartmentModal",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-pencil fa-fw" }));

          var deleteBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm deleteDepartmentBtn",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-trash fa-fw" }));

          var row = $("<tr>")
            .append($("<td>", {
              "class": "align-middle text-nowrap",
              text: this.name
            }))
            .append($("<td>", {
              "class": "align-middle text-nowrap d-none d-md-table-cell",
              text: this.location == null ? "" : this.location
            }))
            .append($("<td>", { "class": "align-middle text-end text-nowrap" })
              .append(editBtn, " ", deleteBtn));

          $("#departmentTableBody").append(row);

        });

      } else {
        $("#departmentTableBody").html("<tr><td>Error retrieving data</td></tr>");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#departmentTableBody").html("<tr><td>Error retrieving data</td></tr>");
    }
  });
}

function loadLocations() {

  $.ajax({
    url: path + "getAllLocations.php",
    type: "POST",
    dataType: "json",
    data: {
      // Shared search box persists across tabs; pass its value to the query.
      search: $("#searchInp").val()
    },
    success: function (result) {

      if (result.status.code == 200) {

        $("#locationTableBody").html("");

        if (result.data.length === 0) {
          $("#locationTableBody").append(noRecordsRow(2, noResultsMessage()));
        }

        $.each(result.data, function () {

          var editBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm",
            "data-bs-toggle": "modal",
            "data-bs-target": "#editLocationModal",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-pencil fa-fw" }));

          var deleteBtn = $("<button>", {
            type: "button",
            "class": "btn btn-primary btn-sm deleteLocationBtn",
            "data-id": this.id
          }).append($("<i>", { "class": "fa-solid fa-trash fa-fw" }));

          var row = $("<tr>")
            .append($("<td>", {
              "class": "align-middle text-nowrap",
              text: this.name
            }))
            .append($("<td>", { "class": "align-middle text-end text-nowrap" })
              .append(editBtn, " ", deleteBtn));

          $("#locationTableBody").append(row);

        });

      } else {
        $("#locationTableBody").html("<tr><td>Error retrieving data</td></tr>");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#locationTableBody").html("<tr><td>Error retrieving data</td></tr>");
    }
  });
}

// Populate the personnel table on first load
loadPersonnel();

// =================================================================
// HEADER BUTTONS
// =================================================================

// Reloads whichever table is currently on display. Both the shared search box
// and the refresh button use this so the active tab is always re-queried with
// the current search term.
function refreshActiveTab() {
  if ($("#personnelBtn").hasClass("active")) {
    loadPersonnel();
  } else if ($("#departmentsBtn").hasClass("active")) {
    loadDepartments();
  } else {
    loadLocations();
  }
}

$("#searchInp").on("keyup", function () {

  // The search box is shared across all three tabs and persists when switching,
  // so re-query whichever table is currently on display with the search term.
  refreshActiveTab();

});

$("#refreshBtn").click(function () {

  refreshActiveTab();

});

$("#filterBtn").click(function () {

  // Open a modal of your own design that allows the user to apply a filter to the personnel table on either department or location
  $("#filterPersonnelModal").modal("show");

});

$("#addBtn").click(function () {

  // Replicate the logic of the refresh button click to open the add modal for the table that is currently on display

  if ($("#personnelBtn").hasClass("active")) {

    $("#addPersonnelModal").modal("show");

  } else {

    if ($("#departmentsBtn").hasClass("active")) {

      $("#addDepartmentModal").modal("show");

    } else {

      $("#addLocationModal").modal("show");

    }

  }

});

// The search box works on every tab, but the department/location filter only
// applies to personnel, so the filter button is enabled on the personnel tab
// and disabled on the department and location tabs.
function toggleFilterButton(enabled) {
  $("#filterBtn").prop("disabled", !enabled);
}

$("#personnelBtn").click(function () {

  // Call function to refresh personnel table
  toggleFilterButton(true);
  loadPersonnel();

});

$("#departmentsBtn").click(function () {

  // Call function to refresh department table
  toggleFilterButton(false);
  loadDepartments();

});

$("#locationsBtn").click(function () {

  // Call function to refresh location table
  toggleFilterButton(false);
  loadLocations();

});

// =================================================================
// PERSONNEL MODALS
// =================================================================

$("#editPersonnelModal").on("show.bs.modal", function (e) {

  $("#editPersonnelMsg").html("");

  $.ajax({
    url: path + "getPersonnelByID.php",
    type: "POST",
    dataType: "json",
    data: {
      // Retrieve the data-id attribute from the calling button
      // see https://getbootstrap.com/docs/5.0/components/modal/#varying-modal-content
      // for the non-jQuery JavaScript alternative
      id: $(e.relatedTarget).attr("data-id")
    },
    success: function (result) {
      var resultCode = result.status.code;

      if (resultCode == 200) {

        // Update the hidden input with the employee id so that
        // it can be referenced when the form is submitted

        $("#editPersonnelEmployeeID").val(result.data.personnel[0].id);

        $("#editPersonnelFirstName").val(result.data.personnel[0].firstName);
        $("#editPersonnelLastName").val(result.data.personnel[0].lastName);
        $("#editPersonnelJobTitle").val(result.data.personnel[0].jobTitle);
        $("#editPersonnelEmailAddress").val(result.data.personnel[0].email);

        $("#editPersonnelDepartment").html("");

        $.each(result.data.department, function () {
          $("#editPersonnelDepartment").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

        $("#editPersonnelDepartment").val(result.data.personnel[0].departmentID);

      } else {
        $("#editPersonnelModal .modal-title").replaceWith(
          "Error retrieving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editPersonnelModal .modal-title").replaceWith(
        "Error retrieving data"
      );
    }
  });
});

// Executes when the form button with type="submit" is clicked

$("#editPersonnelForm").on("submit", function (e) {

  // Executes when the form button with type="submit" is clicked
  // stop the default browser behviour

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  // AJAX call to save form data

  $.ajax({
    url: path + "updatePersonnel.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#editPersonnelEmployeeID").val(),
      firstName: $("#editPersonnelFirstName").val(),
      lastName: $("#editPersonnelLastName").val(),
      jobTitle: $("#editPersonnelJobTitle").val(),
      email: $("#editPersonnelEmailAddress").val(),
      departmentID: $("#editPersonnelDepartment").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#editPersonnelModal").modal("hide");
        loadPersonnel();
      } else {
        $("#editPersonnelMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editPersonnelModal .modal-title").html("Error saving data");
    }
  });
});

$("#addPersonnelModal").on("show.bs.modal", function (e) {

  $("#addPersonnelForm")[0].reset();
  $("#addPersonnelMsg").html("");

  $.ajax({
    url: path + "getAllDepartments.php",
    type: "POST",
    dataType: "json",
    success: function (result) {
      if (result.status.code == 200) {

        $("#addPersonnelDepartment").html("");

        $.each(result.data, function () {
          $("#addPersonnelDepartment").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

      } else {
        $("#addPersonnelModal .modal-title").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#addPersonnelModal .modal-title").html("Error retrieving data");
    }
  });
});

$("#addPersonnelForm").on("submit", function (e) {

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  $.ajax({
    url: path + "insertPersonnel.php",
    type: "POST",
    dataType: "json",
    data: {
      firstName: $("#addPersonnelFirstName").val(),
      lastName: $("#addPersonnelLastName").val(),
      jobTitle: $("#addPersonnelJobTitle").val(),
      email: $("#addPersonnelEmailAddress").val(),
      departmentID: $("#addPersonnelDepartment").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#addPersonnelModal").modal("hide");
        loadPersonnel();
      } else {
        $("#addPersonnelMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#addPersonnelModal .modal-title").html("Error saving data");
    }
  });
});

$("#deletePersonnelModal").on("show.bs.modal", function (e) {

  var id = $(e.relatedTarget).attr("data-id");
  $("#deletePersonnelEmployeeID").val(id);
  $("#deletePersonnelMsg").html("");

  // Personnel is a leaf table, so no integrity check is required, but we
  // still retrieve the name via AJAX so the confirmation identifies the entry.
  $.ajax({
    url: path + "getPersonnelByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: id
    },
    success: function (result) {
      if (result.status.code == 200) {

        var person = result.data.personnel[0];

        // .text() safely escapes the name so it cannot inject markup
        $("#deletePersonnelMsg").text(
          "Are you sure you want to delete " +
          person.firstName + " " + person.lastName + "?"
        );

      } else {
        $("#deletePersonnelMsg").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deletePersonnelMsg").html("Error retrieving data");
    }
  });

});

$("#deletePersonnelForm").on("submit", function (e) {

  e.preventDefault();

  $.ajax({
    url: path + "deletePersonnelByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#deletePersonnelEmployeeID").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#deletePersonnelModal").modal("hide");
        loadPersonnel();
      } else {
        $("#deletePersonnelModal .modal-title").html("Error deleting data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deletePersonnelModal .modal-title").html("Error deleting data");
    }
  });
});

// =================================================================
// DEPARTMENT MODALS
// =================================================================

$("#editDepartmentModal").on("show.bs.modal", function (e) {

  $("#editDepartmentMsg").html("");

  $.ajax({
    url: path + "getDepartmentByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $(e.relatedTarget).attr("data-id")
    },
    success: function (result) {
      if (result.status.code == 200) {

        $("#editDepartmentID").val(result.data.department[0].id);
        $("#editDepartmentName").val(result.data.department[0].name);

        $("#editDepartmentLocation").html("");

        $.each(result.data.location, function () {
          $("#editDepartmentLocation").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

        $("#editDepartmentLocation").val(result.data.department[0].locationID);

      } else {
        $("#editDepartmentModal .modal-title").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editDepartmentModal .modal-title").html("Error retrieving data");
    }
  });
});

$("#editDepartmentForm").on("submit", function (e) {

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  $.ajax({
    url: path + "updateDepartment.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#editDepartmentID").val(),
      name: $("#editDepartmentName").val(),
      locationID: $("#editDepartmentLocation").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#editDepartmentModal").modal("hide");
        loadDepartments();
      } else if (result.status.code == "409") {
        alertAfterHide("#editDepartmentModal", "Record Already Exists", result.status.description);
      } else {
        $("#editDepartmentMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editDepartmentModal .modal-title").html("Error saving data");
    }
  });
});

$("#addDepartmentModal").on("show.bs.modal", function (e) {

  $("#addDepartmentForm")[0].reset();
  $("#addDepartmentMsg").html("");

  $.ajax({
    url: path + "getAllLocations.php",
    type: "POST",
    dataType: "json",
    success: function (result) {
      if (result.status.code == 200) {

        $("#addDepartmentLocation").html("");

        $.each(result.data, function () {
          $("#addDepartmentLocation").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

      } else {
        $("#addDepartmentModal .modal-title").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#addDepartmentModal .modal-title").html("Error retrieving data");
    }
  });
});

$("#addDepartmentForm").on("submit", function (e) {

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  $.ajax({
    url: path + "insertDepartment.php",
    type: "POST",
    dataType: "json",
    data: {
      name: $("#addDepartmentName").val(),
      locationID: $("#addDepartmentLocation").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#addDepartmentModal").modal("hide");
        loadDepartments();
      } else if (result.status.code == "409") {
        alertAfterHide("#addDepartmentModal", "Record Already Exists", result.status.description);
      } else {
        $("#addDepartmentMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#addDepartmentModal .modal-title").html("Error saving data");
    }
  });
});

// Department delete button is opened via JS (not data-bs-target) so the
// referential-integrity check can run first.
$("#departmentTableBody").on("click", ".deleteDepartmentBtn", function () {

  var id = $(this).attr("data-id");
  $("#deleteDepartmentID").val(id);

  $.ajax({
    url: path + "checkDepartmentUse.php",
    type: "POST",
    dataType: "json",
    data: {
      id: id
    },
    success: function (result) {
      if (result.status.code == 200) {

        var count = parseInt(result.data[0].personnelCount, 10);

        if (count > 0) {
          $("#deleteDepartmentMsg").html(
            "Cannot delete &mdash; " + count + " personnel still assigned to this department."
          );
          $("#deleteDepartmentConfirmBtn").prop("disabled", true);
        } else {
          $("#deleteDepartmentMsg").html("Are you sure you want to delete this department?");
          $("#deleteDepartmentConfirmBtn").prop("disabled", false);
        }

        $("#deleteDepartmentModal").modal("show");

      } else {
        $("#deleteDepartmentMsg").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deleteDepartmentMsg").html("Error retrieving data");
    }
  });
});

$("#deleteDepartmentForm").on("submit", function (e) {

  e.preventDefault();

  $.ajax({
    url: path + "deleteDepartmentByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#deleteDepartmentID").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#deleteDepartmentModal").modal("hide");
        loadDepartments();
      } else {
        $("#deleteDepartmentModal .modal-title").html("Error deleting data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deleteDepartmentModal .modal-title").html("Error deleting data");
    }
  });
});

// =================================================================
// LOCATION MODALS
// =================================================================

$("#editLocationModal").on("show.bs.modal", function (e) {

  $("#editLocationMsg").html("");

  $.ajax({
    url: path + "getLocationByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $(e.relatedTarget).attr("data-id")
    },
    success: function (result) {
      if (result.status.code == 200) {

        $("#editLocationID").val(result.data[0].id);
        $("#editLocationName").val(result.data[0].name);

      } else {
        $("#editLocationModal .modal-title").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editLocationModal .modal-title").html("Error retrieving data");
    }
  });
});

$("#editLocationForm").on("submit", function (e) {

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  $.ajax({
    url: path + "updateLocation.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#editLocationID").val(),
      name: $("#editLocationName").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#editLocationModal").modal("hide");
        loadLocations();
      } else if (result.status.code == "409") {
        alertAfterHide("#editLocationModal", "Record Already Exists", result.status.description);
      } else {
        $("#editLocationMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#editLocationModal .modal-title").html("Error saving data");
    }
  });
});

$("#addLocationModal").on("show.bs.modal", function (e) {

  $("#addLocationForm")[0].reset();
  $("#addLocationMsg").html("");

});

$("#addLocationForm").on("submit", function (e) {

  e.preventDefault();

  if (!formIsValid(this)) {
    return;
  }

  $.ajax({
    url: path + "insertLocation.php",
    type: "POST",
    dataType: "json",
    data: {
      name: $("#addLocationName").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#addLocationModal").modal("hide");
        loadLocations();
      } else if (result.status.code == "409") {
        alertAfterHide("#addLocationModal", "Record Already Exists", result.status.description);
      } else {
        $("#addLocationMsg").html(
          result.status.code == "422" ? result.status.description : "Error saving data"
        );
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#addLocationModal .modal-title").html("Error saving data");
    }
  });
});

// Location delete button is opened via JS (not data-bs-target) so the
// referential-integrity check can run first.
$("#locationTableBody").on("click", ".deleteLocationBtn", function () {

  var id = $(this).attr("data-id");
  $("#deleteLocationID").val(id);

  $.ajax({
    url: path + "checkLocationUse.php",
    type: "POST",
    dataType: "json",
    data: {
      id: id
    },
    success: function (result) {
      if (result.status.code == 200) {

        var count = parseInt(result.data[0].departmentCount, 10);

        if (count > 0) {
          $("#deleteLocationMsg").html(
            "Cannot delete &mdash; " + count + " department(s) still assigned to this location."
          );
          $("#deleteLocationConfirmBtn").prop("disabled", true);
        } else {
          $("#deleteLocationMsg").html("Are you sure you want to delete this location?");
          $("#deleteLocationConfirmBtn").prop("disabled", false);
        }

        $("#deleteLocationModal").modal("show");

      } else {
        $("#deleteLocationMsg").html("Error retrieving data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deleteLocationMsg").html("Error retrieving data");
    }
  });
});

$("#deleteLocationForm").on("submit", function (e) {

  e.preventDefault();

  $.ajax({
    url: path + "deleteLocationByID.php",
    type: "POST",
    dataType: "json",
    data: {
      id: $("#deleteLocationID").val()
    },
    success: function (result) {
      if (result.status.code == 200) {
        $("#deleteLocationModal").modal("hide");
        loadLocations();
      } else {
        $("#deleteLocationModal .modal-title").html("Error deleting data");
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      $("#deleteLocationModal .modal-title").html("Error deleting data");
    }
  });
});

// =================================================================
// FILTER MODAL
// =================================================================

$("#filterPersonnelModal").on("show.bs.modal", function (e) {

  // Filter settings are NOT retained. Every time the modal opens we clear any
  // active filter and rebuild both selects at their default "All" option, so
  // the user never sees a previous selection.
  personnelFilter = { departmentID: "", locationID: "" };

  // Populate department dropdown (rebuilt fresh from the database)
  $.ajax({
    url: path + "getAllDepartments.php",
    type: "POST",
    dataType: "json",
    success: function (result) {
      if (result.status.code == 200) {

        $("#filterDepartment").html("");
        $("#filterDepartment").append($("<option>", { value: "", text: "All departments" }));

        $.each(result.data, function () {
          $("#filterDepartment").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

        // Default to "All" and enabled — no previous selection retained.
        $("#filterDepartment").val("").prop("disabled", false);
      }
    }
  });

  // Populate location dropdown (rebuilt fresh from the database)
  $.ajax({
    url: path + "getAllLocations.php",
    type: "POST",
    dataType: "json",
    success: function (result) {
      if (result.status.code == 200) {

        $("#filterLocation").html("");
        $("#filterLocation").append($("<option>", { value: "", text: "All locations" }));

        $.each(result.data, function () {
          $("#filterLocation").append(
            $("<option>", {
              value: this.id,
              text: this.name
            })
          );
        });

        // Default to "All" and enabled — no previous selection retained.
        $("#filterLocation").val("").prop("disabled", false);
      }
    }
  });

  // Reflect the cleared filter in the personnel table.
  loadPersonnel();
});

// The filter applies dynamically as the user changes a select (no APPLY button).
// Choosing a department clears/disables location and vice versa, so the user
// always filters on EITHER department OR location.

$("#filterDepartment").on("change", function () {

  var departmentID = $(this).val();

  personnelFilter = { departmentID: departmentID, locationID: "" };

  $("#filterLocation").val("").prop("disabled", departmentID !== "");

  loadPersonnel();
});

$("#filterLocation").on("change", function () {

  var locationID = $(this).val();

  personnelFilter = { departmentID: "", locationID: locationID };

  $("#filterDepartment").val("").prop("disabled", locationID !== "");

  loadPersonnel();
});

// =================================================================
// FORM VALIDATION UI
// =================================================================
// Replace the browser's native validation pop-up with Bootstrap's inline
// feedback (red border + red helper text under each field), the style used by
// most modern web forms. The pattern / required / maxlength rules already on
// the inputs still drive validity; we just render the result inline. The
// server-side checks remain the final backstop.

$("form").each(function () {

  var form = this;
  var $fields = $(form).find("input[pattern], input[required]");

  // Only forms that actually have constrained inputs (skips delete/filter).
  if ($fields.length === 0) {
    return;
  }

  // Turn off the native browser bubble so our inline messages show instead.
  form.setAttribute("novalidate", "novalidate");

  // Add one inline message per field, reusing the field's own title text.
  $fields.each(function () {
    if ($(this).siblings(".invalid-feedback").length === 0) {
      var message = $(this).attr("title") || "Please enter a valid value.";
      $("<div>", { "class": "invalid-feedback", text: message }).appendTo($(this).parent());
    }
  });
});

// Runs at the top of each form's submit handler. Marks only the invalid fields
// with Bootstrap's red "is-invalid" styling (valid fields get no green tick, so
// the UI never contradicts an error) and returns false to stop the save.
function formIsValid(form) {
  var valid = true;
  $(form).find("input[pattern], input[required]").each(function () {
    if (this.checkValidity()) {
      $(this).removeClass("is-invalid");
    } else {
      $(this).addClass("is-invalid");
      valid = false;
    }
  });
  return valid;
}

// Clears the red styling from a field as soon as its value becomes valid.
$("form").on("input", "input.is-invalid", function () {
  if (this.checkValidity()) {
    $(this).removeClass("is-invalid");
  }
});

// Shows the shared alert modal (used for duplicate-record and similar notices).
function showAlert(title, message) {
  $("#alertModalTitle").text(title);
  $("#alertModalBody").text(message);
  $("#alertModal").modal("show");
}

// Closes the given modal, then shows the alert modal once it has fully hidden
// (so the old modal is never left open behind the message).
function alertAfterHide(sourceModal, title, message) {
  $(sourceModal).one("hidden.bs.modal", function () {
    showAlert(title, message);
  }).modal("hide");
}

// Clear validation styling each time a modal opens so a fresh form is clean.
$(".modal").on("show.bs.modal", function () {
  $(this).find(".is-invalid").removeClass("is-invalid");
});
